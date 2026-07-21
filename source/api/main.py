from io import BytesIO
from pathlib import Path
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from source.capacity_optimizer.weekly_production_optimizer import (
    optimizer_arguments_helper,
    WeeklyProductionOptimizer,
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8000"],  # Vite's default dev port
    allow_methods=["POST"],
    allow_headers=["*"],
)


@app.post("/api/upload-csvs")
async def upload_csvs(
    demand_csv: UploadFile = File(..., alias="demand.csv"),
    products_csv: UploadFile = File(..., alias="products.csv"),
    facilities_csv: UploadFile = File(..., alias="facilities.csv"),
):
    try:
        demand_bytes = BytesIO(await demand_csv.read())
        products_bytes = BytesIO(await products_csv.read())
        facilities_bytes = BytesIO(await facilities_csv.read())

        args_dict, product_cost = optimizer_arguments_helper(
            demand_bytes, facilities_bytes, products_bytes
        )

        optimizer = WeeklyProductionOptimizer(args_dict, product_cost)
        result_df = optimizer.dynamic_programming_optimizer()

        return {
            "status": "success",
            "rows": len(result_df),
            "results": result_df.to_dict(orient="records"),
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}


FRONTEND_DIST = (
    Path(__file__).resolve().parent.parent / "supply-planner-dashboard" / "dist"
)
app.mount("/", StaticFiles(directory=FRONTEND_DIST, html=True), name="frontend")
