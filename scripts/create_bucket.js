const { createClient } = require("@supabase/supabase-js");
const supabase = createClient(
  "https://hagohitcffehwdqyubif.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhhZ29oaXRjZmZlaHdkcXl1YmlmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Nzk2NDU0MSwiZXhwIjoyMDgzNTQwNTQxfQ.7-k6i9KNmU4YGcALjMuc14G08oGBZvZhIXIFkXRgJjw"
);

async function run() {
  console.log("Creating bucket 'actividades'...");
  const { data, error } = await supabase.storage.createBucket("actividades", {
    public: true,
  });
  if (error) {
    console.log("Error or already exists:", error.message);
  } else {
    console.log("Bucket 'actividades' created successfully");
  }
  process.exit(0);
}

run();
