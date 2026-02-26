import json

def generate_asset_url(ref):
    # Sanity asset ref format: image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg
    # or file-01796a00ff4fd0c472b88ed8e6904b52d7eb8464-glb
    try:
        parts = ref.split('-')
        asset_type = parts[0]
        cdn_type = 'images' if asset_type == 'image' else 'files'
        id_part = parts[1]
        ext = parts[-1]
        
        # for images there is a dimension part, for files there isn't
        if asset_type == 'image':
            return f"https://cdn.sanity.io/images/z4rfkkmu/production/{id_part}-{parts[2]}.{ext}"
        else:
            return f"https://cdn.sanity.io/files/z4rfkkmu/production/{id_part}.{ext}"
    except:
        return ""

def resolve_refs(node, lookup_table):
    if isinstance(node, dict):
        if '_ref' in node:
            ref_id = node['_ref']
            
            # Asset references
            if ref_id.startswith('image-') or ref_id.startswith('file-'):
                return generate_asset_url(ref_id)
            
            # Document references
            if ref_id in lookup_table:
                # deep copy to avoid cyclic references if not careful (though sanity DAG usually fine)
                return resolve_refs(lookup_table[ref_id], lookup_table)
            return node
        else:
            return {k: resolve_refs(v, lookup_table) for k, v in node.items()}
    elif isinstance(node, list):
        return [resolve_refs(item, lookup_table) for item in node]
    else:
        return node

with open('sanity_data.json', 'r') as f:
    data = json.load(f).get('result', [])

lookup = {item['_id']: item for item in data if '_id' in item}

# Find the home page
home_page = None
for item in data:
    if item.get('_type') == 'homePage':
        home_page = resolve_refs(item, lookup)
        break

# Find settings / global
settings = None
for item in data:
    if item.get('_type') == 'settings':
        settings = resolve_refs(item, lookup)
        break

resolved_data = {
    'homePage': home_page,
    'settings': settings,
    'projects': [resolve_refs(item, lookup) for item in data if item.get('_type') == 'project']
}

with open('src/data.json', 'w') as f:
    json.dump(resolved_data, f, indent=2)

print("Data extracted successfully to src/data.json")
