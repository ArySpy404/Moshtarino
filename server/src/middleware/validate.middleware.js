export function validate(schema, source = "body") {
  return (req, res, next) => {
    const input =
      source === "body"
        ? req.body
        : source === "query"
          ? req.query
          : req.params;

    const result = schema.safeParse(input);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || source,
        message: issue.message,
      }));

      return res.status(400).json({
        status: "fail",
        message: "Validation failed",
        errors,
      });
    }

    if (source === "body") req.body = result.data;
    else if (source === "query") req.validatedQuery = result.data;
    else req.validatedParams = result.data;

    next();
  };
}

export default validate;
