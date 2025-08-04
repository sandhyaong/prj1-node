const express = require("express");
const {
  getMcqs,
  getMcqsForTest,
  getFlagErrorMcqs,
  getMcq,
  createMcq,
  updateMcq,
  deleteMcq,
  updateMcqWithTestId,
  uploadexplanationImage,
  uploadMcqImage,
} = require("../controllers/mcqs");
const router = express.Router({ mergeParams: true });
const MCQ = require("../models/Mcqs");
const advancedResults = require("../middleware/advancedResults");
const { protect, authorize } = require("../middleware/auth");

const populateRefs = [
  {
    path: "testIds",
    select: "name archived",
  },
  {
    path: "subject",
    select: "name archived",
  },
  {
    path: "unit",
    select: "name archived",
  },
];

router
  .route("/")
  .get(
    protect,
    authorize("facilitator", "admin", "student"),
    advancedResults(MCQ, populateRefs),
    getMcqs
  )
  .post(protect, authorize("facilitator", "admin"), createMcq);
router
  .route("/flagerrors")
  .get(protect, authorize("facilitator", "admin", "student"), getFlagErrorMcqs);
router
  .route("/:id")
  .get(protect, authorize("facilitator", "admin", "student"), getMcq)
  .put(protect, authorize("facilitator", "admin", "student"), updateMcq)
  .delete(protect, authorize("facilitator", "admin"), deleteMcq);
router
  .route("/:testId/updatemcqs")
  .put(protect, authorize("facilitator", "admin"), updateMcqWithTestId);
router
  .route("/:testId/testmcq")
  .get(protect, authorize("facilitator", "admin", "student"), getMcqsForTest);
router
  .route("/:id/upload-question-image")
  .put(protect, authorize("facilitator", "admin"), uploadMcqImage);
router
  .route("/:id/upload-explanation-image")
  .put(protect, authorize("facilitator", "admin"), uploadexplanationImage);
module.exports = router;
