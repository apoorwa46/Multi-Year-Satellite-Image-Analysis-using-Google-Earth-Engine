// Define your area of interest (drawn polygon or imported FeatureCollection)
var geometry = geometry

// Load Sentinel-2 Surface Reflectance data
var image = ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
  .filterBounds(geometry)
  .filterDate('2021-01-01', '2021-12-31')  // Filter by Date
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10)) // Filter by Cloud cover (10%)
  .sort('CLOUDY_PIXEL_PERCENTAGE')  // Sort by least cloudy
  .mosaic();  // Get the least cloudy image or for Mosaic replace the .first(); with .mosaic();
  
// Select bands B1 to B8
var bands = ['B2', 'B3', 'B4','B8'];
var selected = image.select(bands);

// Apply scaling factor (divide by 10000 for reflectance)
var scaled = selected.divide(10000).clip(geometry);

// Display the image
Map.centerObject(geometry, 10);
Map.addLayer(scaled, {bands: ['B4', 'B3', 'B2'], min: 0, max: 0.3}, 'Sentinel-2 RGB');

// Export to Google Drive
Export.image.toDrive({
  image: scaled,
  description: 'Sentinel2_Scaled_Export',
  scale: 10,
  region: geometry,
  fileFormat: 'GeoTIFF'
});




// Code Explanation
// Line-by-line breakdown of the GEE script:
// •	var geometry = geometry — References the polygon geometry you drew in the map panel. This variable is auto-imported.
// •	ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED") — Loads the Sentinel-2 Level-2A harmonized surface reflectance image collection from the GEE data catalog.
// •	.filterBounds(geometry) — Filters the image collection to only include images that intersect with the defined geometry (your study area).
// •	.filterDate('2021-01-01', '2021-12-31') — Filters images to the year 2021. Repeat this step for each year (2022, 2023, 2024, 2025) to download 5 separate TIFF files.
// •	.filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10)) — Keeps only images where cloud cover is less than 10% to ensure clean imagery.
// •	.sort('CLOUDY_PIXEL_PERCENTAGE') — Sorts the filtered collection in ascending order of cloud cover percentage.
// •	.mosaic() — Combines all filtered images into a single composite image using the least-cloudy pixels on top.
// •	image.select(['B2','B3','B4','B8']) — Selects only the four required spectral bands: Blue, Green, Red, and NIR.
// •	.divide(10000).clip(geometry) — Converts raw digital numbers to surface reflectance values (0 to 1 range) and clips to the study area.
// •	Map.addLayer() — Displays the RGB composite image (B4=Red, B3=Green, B2=Blue) on the interactive map.
// •	Export.image.toDrive() — Creates an export task to save the processed image as a GeoTIFF file to Google Drive at 10m resolution.
