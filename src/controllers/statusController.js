exports.health = (req, res) => {
  console.log('✅ Health check endpoint called');
  res.json({
    status: "success",
    message: "app is running"
  });
};