document.addEventListener("DOMContentLoaded", () => {
  const category = document.getElementById("id_category");
  const customMaterial = document.getElementById("id_custom_material_type");
  const customMaterialRow = customMaterial?.closest("[data-custom-material-row]");

  if (!category || !customMaterial || !customMaterialRow) return;

  const updateCustomMaterialField = () => {
    const isOther = category.value === category.dataset.otherId;
    customMaterialRow.hidden = !isOther;
    customMaterial.required = isOther;
  };

  category.addEventListener("change", updateCustomMaterialField);
  updateCustomMaterialField();
});
