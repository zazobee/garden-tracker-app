import express from "express";

import {
  getAllPlants,
  getPlant,
  createPlant,
  updatePlant,
  deletePlant,
} from "../controllers/plantController.js";
import {
  checkPlantId,
  validatePlantBody,
} from "../middleware/plantMiddleware.js";

// Runs automatically whenever an API route contains :id.
router.param("id", checkPlantId);

router.route("/").get(getAllPlants).post(validatePlantBody, createPlant);

router
  .route("/:id")
  .get(getPlant)
  .patch(validatePlantBody, updatePlant)
  .delete(deletePlant);

export default router;