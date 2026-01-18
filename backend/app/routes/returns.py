from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.schemas.returns import (
    ReturnCreate,
    ReturnResponse,
    ReturnDispatchResponse,
    ReturnProduct,
    ReturnedProductOut
)
from app.services.returns import create_return, get_returns
from app.models.dispatch import Dispatch
from app.models.product import Product
import json

router = APIRouter(prefix="/returns", tags=["Returns"])


@router.post("/", response_model=ReturnResponse)
def register_return(
    data: ReturnCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    return create_return(db, data, current_user)


@router.get("/", response_model=List[ReturnResponse])
def list_returns(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    results = get_returns(db)
    for r in results:
        r.products = [ReturnedProductOut(**item) for item in json.loads(r.products_json)]
    return results


@router.get("/{identifier}", response_model=ReturnDispatchResponse)
def get_dispatch_by_tracking_number(
    identifier: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    dispatch = (
        db.query(Dispatch)
        .filter((Dispatch.tracking_number == identifier) | (Dispatch.order_number == identifier))
        .first()
    )

    if not dispatch:
        raise HTTPException(status_code=404, detail="No se encontró despacho asociado a esa guía u orden.")

    dispatched_products = json.loads(dispatch.products_json)
    products_response = []

    for item in dispatched_products:
        product = db.query(Product).filter(Product.id == item["product_id"]).first()
        if not product:
            continue
        products_response.append({
            "product_id": product.id,
            "quantity": item["quantity"],
            "code": product.code,
            "name": product.name
        })

    return {
        "order_number": dispatch.order_number,
        "tracking_number": dispatch.tracking_number,
        "products": products_response
    }


