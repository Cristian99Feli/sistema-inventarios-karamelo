from sqlalchemy.orm import Session
from app.models.dispatch import Dispatch
from app.models.product import Product
from app.models.returns import Return
from app.schemas.returns import ReturnCreate
from fastapi import HTTPException
import json

from app.services.audit import log_action

def create_return(db: Session, return_data: ReturnCreate, current_user: dict | None = None):
    # Buscar la orden de despacho
    dispatch = db.query(Dispatch).filter(Dispatch.tracking_number == return_data.tracking_number).first()
    if not dispatch:
        raise HTTPException(status_code=404, detail="Guía no encontrada en despachos.")

    # Evitar duplicados
    existing_return = db.query(Return).filter(Return.tracking_number == return_data.tracking_number).first()
    if existing_return:
        raise HTTPException(status_code=400, detail="Esta guía ya fue devuelta.")

    # Concurrencia: bloqueamos filas de productos afectados
    product_ids = [p.product_id for p in return_data.products]
    products = (
        db.query(Product)
        .filter(Product.id.in_(product_ids))
        .with_for_update()
        .all()
    )
    product_map = {p.id: p for p in products}

    # Actualizar stock y construir lista enriquecida
    products_enriched = []
    for item in return_data.products:
        product = product_map.get(item.product_id)
        if not product:
            raise HTTPException(status_code=404, detail=f"Producto con ID {item.product_id} no encontrado.")
        product.stock += item.quantity
        products_enriched.append({
            "product_id": item.product_id,
            "quantity": item.quantity,
            "code": product.code,
            "name": product.name,
        })

    return_record = Return(
        tracking_number=return_data.tracking_number,
        carrier=dispatch.carrier,
        observation=return_data.observation,
        created_by=return_data.created_by,
        products_json=json.dumps(products_enriched),
    )

    db.add(return_record)
    db.commit()
    db.refresh(return_record)

    log_action(
        db,
        user=current_user,
        action="CREATE",
        entity_type="Return",
        entity_id=return_record.id,
        details={
            "tracking_number": return_record.tracking_number,
            "carrier": return_record.carrier,
        },
    )

    return {
        "id": return_record.id,
        "tracking_number": return_record.tracking_number,
        "carrier": return_record.carrier,
        "observation": return_record.observation,
        "created_by": return_record.created_by,
        "created_at": return_record.created_at,
        "products": products_enriched  # ✅ Lo que el esquema espera
    }

def get_returns(db: Session):
    return db.query(Return).order_by(Return.created_at.desc()).all()
