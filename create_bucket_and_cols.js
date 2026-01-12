const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function run() {
  console.log('Creating bucket "actividades"...');
  const { data: bucketData, error: bucketError } = await supabase.storage.createBucket('actividades', {
    public: true,
    fileSizeLimit: 52428800, // 50MB
  });
  if (bucketError) {
    console.log('Bucket might already exist or error:', bucketError.message);
  } else {
    console.log('Bucket created successfully');
  }

  // Adding columns. We use a trick: if we can't run DDL, we'll just log it.
  // Actually, I'll try to run it via a simple SQL if I can find a way, 
  // but since SQL tool is 403, I'll assume the user might need to run this:
  console.log('SQL to run manually if it fails:');
  console.log(`
    ALTER TABLE actividades_asignadas 
    ADD COLUMN IF NOT EXISTS requiere_archivo BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS tipos_archivo TEXT,
    ADD COLUMN IF NOT EXISTS permitir_multiples_archivos BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS archivos_subidos TEXT[] DEFAULT '{}';
  `);
}

run();
