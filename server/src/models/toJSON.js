// Shared schema option so every model returns `id` (string) instead of
// Mongo's `_id`/`__v`, which keeps the frontend simple.
export const toJSONOptions = {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
};
