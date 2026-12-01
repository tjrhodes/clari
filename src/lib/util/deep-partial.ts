/** Every field optional, all the way down: the shape of an answer that is still arriving. */
export type DeepPartial<Thing> = Thing extends (infer Item)[]
  ? DeepPartial<Item>[]
  : Thing extends object
    ? { [Key in keyof Thing]?: DeepPartial<Thing[Key]> }
    : Thing;
