import React from "react";
import { useLocation, useParams } from "react-router-dom";
import TakeTest from "../components/TakeTest";

const ReattemptTest = () => {
  const { id } = useParams();
  const location = useLocation();
  const stateTest = location.state?.test || null;

  return <TakeTest initialTest={stateTest} testIdOverride={id} />;
};

export default ReattemptTest;
