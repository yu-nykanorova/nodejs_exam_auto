import { Router } from "express";

import { advertRouter } from "./advert.router.js";
import { authRouter } from "./auth.router.js";
import { brandRouter } from "./brand.router.js";
import { modelRouter } from "./model.router.js";
import { userRouter } from "./user.router.js";

const router = Router();

router.use("/auth", authRouter);
router.use("/users", userRouter);
router.use("/adverts", advertRouter);
router.use("/brands", brandRouter);
router.use("/models", modelRouter);

export const apiRouter = router;
