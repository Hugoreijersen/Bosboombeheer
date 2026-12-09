/// <reference path="../pb_data/types.d.ts" />
// De Bosboom — partners als vruchten in een boom (eerst: Yuzu in de Eik).
// Een partner heeft een eigen thuis/weg, los van de bewoner, en wordt live gedeeld (telefoons en kiosk).
// Alleen thuis/weg mag veranderen; naam, boom en vrucht liggen vast.
migrate((app) => {
  const AUTH = "@request.auth.id != '' && @request.auth.collectionName = 'users'";
  const residents = app.findCollectionByNameOrId("residents");
  const c = new Collection({
    type: "base", name: "partners",
    fields: [
      { name: "id", type: "text", primaryKey: true, required: true, system: true, min: 1, max: 30,
        pattern: "^[a-z0-9_-]+$", autogeneratePattern: "[a-z0-9]{15}" },
      { name: "name", type: "text", required: true, max: 40 },
      { name: "resident_id", type: "relation", maxSelect: 1, collectionId: residents.id, cascadeDelete: true, required: true },
      { name: "fruit", type: "text", max: 20 },
      { name: "is_home", type: "bool" },
    ],
    listRule: AUTH, viewRule: AUTH, createRule: null, deleteRule: null,
    updateRule: AUTH + " && @request.body.name:isset = false && @request.body.resident_id:isset = false && @request.body.fruit:isset = false",
  });
  app.save(c);
  const r = new Record(c);
  r.set("id", "yuzu"); r.set("name", "Yuzu"); r.set("resident_id", "eik"); r.set("fruit", "yuzu"); r.set("is_home", false);
  app.save(r);
}, (app) => {
  app.delete(app.findCollectionByNameOrId("partners"));
});
