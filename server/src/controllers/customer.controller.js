import * as customerService from "../services/customer.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.createCustomer(
    req.user.id,
    req.body,
    req.user.settings,
  );

  return res.status(201).json({
    status: "success",
    customer,
  });
});

export const listCustomers = asyncHandler(async (req, res) => {
  const result = await customerService.listCustomers(
    req.user.id,
    req.validatedQuery,
  );

  return res.status(200).json({
    status: "success",
    customers: result.customers,
    pagination: result.pagination,
  });
});

export const getCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.getCustomer(
    req.user.id,
    req.validatedParams.id,
  );

  return res.status(200).json({
    status: "success",
    customer,
  });
});

export const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.updateCustomer(
    req.user.id,
    req.validatedParams.id,
    req.body,
  );

  return res.status(200).json({
    status: "success",
    customer,
  });
});

export const deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.deleteCustomer(
    req.user.id,
    req.validatedParams.id,
  );

  return res.status(200).json({
    status: "success",
    message: "Customer deleted successfully",
    customer,
  });
});
