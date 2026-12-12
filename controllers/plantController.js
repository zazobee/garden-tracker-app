import { getPlantsCollection } from "../data/mongoClient.js";

export async function getAllPlants(res, next) {
  try {
    const plants = await getPlantsCollection()
    res.status(200).json({
      status: "success",
      results: plants.length,
      data: { plants },
    });
  } catch (error) {
    next(error);
  }
}

export function getPlant(req, res) {
  res.status(200).json({
    status: "success",
    data: { plant: req.plant },
  });
}

export async function createPlant(req, res, next) {
  try {
    const products = getPlantsCollection();

    const newPlant = {
      title: req.body.title,
      icon: req.body.icon,
      location: req.body.location,
      price: Number(req.body.price),
      description: req.body.description ?? "",
      inStock: req.body.inStock ?? true,
      ownerId: req.authUser._id,
    };
    const result = await plants.insertOne(newPlant);
    const createPlant = await plants.findOne({
      _id: result.insertedId,
    });

    res.status(201).json({
      status: "success",
      data: { plant: createPlant },
    });
  } catch (error) {
    next(error);
  }
}

export async function updatePlant(req, res, next) {
  try {
    const editableFields = ["title", "icon", "location", "price", "description", "inStock"];
    const updates = Object.fromEntries(
      editableFields
        .filter((field) => req.body[field] !== undefined)
        .map((field) => [field, req.body[field]]),
    );
    if (updates.price !== undefined) {
      updates.price = Number(updates.price);
    }

    await getPlantsCollection().updateOne(
      { _id: req.plant._id, ownerId: req.authUser._id },
      { $set: updates },
    );

    const updatedPlant = await getPlantsCollection().findOne({
      _id: req.plant._id,
      ownerId: req.authUser._id,
    });
    res.status(200).json({
      status: "success",
      data: { plant: updatedPlant },
    });
  } catch (error) {
    next(error);
  }
}

export async function deletePlant(req, res, next) {
  try {
    await getPlantsCollection().deleteOne({
      _id: req.plant._id,
      ownerId: req.authUser._id,
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}