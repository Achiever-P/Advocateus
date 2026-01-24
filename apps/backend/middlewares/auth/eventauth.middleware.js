export default function eventAuthMiddleware(req, res, next) {
  req.user = {
    id: '123',
    employeeId: '123',
    role: 'employee',
  };
  next();
}
