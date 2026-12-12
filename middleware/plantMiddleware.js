import { ObjectId } from "mongodb";
import { getPlantsCollection } from "../data/mongoClient.js";

export async function checkPlantId(req, res, next) {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid ID",
      });
    }
    const plant = await getPlantsCollection().findOne({
      _id: new ObjectId(id),
      ownerId: req.authUser._id,
    });

    if (!plant) {
      return res.status(404).json({
        status: "fail",
        message: "Plant not found",
      });
    }

    req.plant = plant;
    next();
  } catch (error) {
    next(error);
  }
}

export function validatePlantBody(req, res, next) {
  const isCreate = req.method === "POST";
  const { title, location, price } = req.body;

  if (isCreate && (!title || !location || price === undefined)) {
    return res.status(400).json({
      status: "fail",
      message: "please fill in remaining boxes",
    });
  }

  if (price !== undefined) {
    const numericPrice = Number(price);

    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        status: "fail",
        message: "price must be a non-negative number",
      });
    }
  }

  next();
}