<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/index_migration/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 인덱스 마이그레이션하기: 벡터 양자화, 재개, 백업, 마법사

!!! warning "경고"

    인덱스 마이그레이터는 **실험적** 기능입니다. API, CLI 명령,
    디스크 형식(계획, 백업)은 향후 릴리스에서 변경될 수 있습니다. 프로덕션
    인덱스에 적용하기 전에 마이그레이션 계획을 신중하게 검토하세요.

이 안내서에서는 프로그래밍 방식 API를 사용하여 **벡터 양자화** 마이그레이션
(`float32` -> `float16`)을 처음부터 끝까지 안내합니다. 다음 방법을
배웁니다.

- 변경 사항을 설명하는 스키마 패치 만들기
- 마이그레이션 **계획**을 생성하고 검토하기(읽기 전용)
- 필수 디스크 백업과 함께 마이그레이션 **적용**하기
- **백업이 있는 위치**를 찾고 진행 상황 헤더 살펴보기
- **크래시에 안전한 재개**를 이해하고 마이그레이션을 안전하게 다시 실행하기
- **백업에서 원본 벡터 다시 로드하기**(롤백)
- **마법사**를 통해 같은 마이그레이션을 만들고 적용하기

개념적 배경은
[인덱스 마이그레이션](../../concepts/index-migrations.md)과
[인덱스 마이그레이션하기 방법 안내](migrate-indexes.md)를 참고하세요.

**필수 조건:** `redis://localhost:6379`에서 실행 중인 Redis 8.0 이상(또는 Redis Stack)과
설치된 `redisvl`.

```python
import os
import glob
import numpy as np
import yaml

from redisvl.index import SearchIndex
from redisvl.redis.utils import array_to_buffer
from redisvl.query import VectorQuery

REDIS_URL = "redis://localhost:6379"
INDEX_NAME = "products"
DIMS = 8
N_DOCS = 600

np.random.seed(42)

def delete_matching(client, pattern, batch_size=500):
    deleted = 0
    batch = []
    for key in client.scan_iter(match=pattern, count=batch_size):
        batch.append(key)
        if len(batch) >= batch_size:
            deleted += client.delete(*batch)
            batch = []
    if batch:
        deleted += client.delete(*batch)
    return deleted
```

## 1. float32 벡터로 원본 인덱스 만들기

`embedding` 필드에 전체 정밀도의 `float32` 벡터를 저장하는 작은 Hash 인덱스로
시작한 다음 임의의 데이터를 로드합니다.

```python
schema = {
    "index": {
        "name": INDEX_NAME,
        "prefix": "product",
        "storage_type": "hash",
    },
    "fields": [
        {"name": "name", "type": "text"},
        {"name": "category", "type": "tag"},
        {
            "name": "embedding",
            "type": "vector",
            "attrs": {
                "algorithm": "flat",
                "dims": DIMS,
                "distance_metric": "cosine",
                "datatype": "float32",
            },
        },
    ],
}

index = SearchIndex.from_dict(schema, redis_url=REDIS_URL)
if index.exists():
    index.delete(drop=True)
stale_keys = delete_matching(index.client, "product:*")
if stale_keys:
    print(f"Removed {stale_keys} stale demo key(s)")
index.create()

vectors = np.random.rand(N_DOCS, DIMS).astype(np.float32)
data = [
    {
        "name": f"product {i}",
        "category": "electronics" if i % 2 == 0 else "books",
        "embedding": array_to_buffer(vectors[i], dtype="float32"),
    }
    for i in range(N_DOCS)
]
keys = index.load(data)
print(f"Loaded {len(keys)} documents into '{INDEX_NAME}'")
```

```
Loaded 600 documents into 'products'
```

```python
!rvl index listall --url redis://localhost:6379
```

```
Indices:
1. products
```

## 2. 스키마 패치로 변경 사항 설명하기

**스키마 패치**는 변경되는 것만 나열합니다. 여기에서는 `embedding` 필드의
데이터 타입을 `float32`에서 `float16`으로 업데이트합니다(메모리 2배
감소). 플래너가 읽을 수 있는 YAML 파일에 이를 기록합니다.

```python
patch = {
    "version": 1,
    "changes": {
        "update_fields": [
            {"name": "embedding", "attrs": {"datatype": "float16"}},
        ]
    },
}

with open("schema_patch.yaml", "w") as f:
    yaml.safe_dump(patch, f, sort_keys=False)

print(open("schema_patch.yaml").read())
```

```
version: 1
changes:
  update_fields:
  - name: embedding
    attrs:
      datatype: float16
```

## 3. 마이그레이션 계획 만들기(읽기 전용)

`create_plan`은 라이브 인덱스의 스냅샷을 만들고, 패치와 비교하고,
`MigrationPlan`을 반환합니다. **데이터는 수정되지 않습니다.** 적용하기 전에
경고와 분류된 변경 사항을 검토하세요.

```python
from redisvl.migration import MigrationPlanner, MigrationExecutor
from redisvl.migration.utils import write_yaml

planner = MigrationPlanner()
plan = planner.create_plan(
    index_name=INDEX_NAME,
    schema_patch_path="schema_patch.yaml",
    redis_url=REDIS_URL,
)

print("Index:     ", plan.source.index_name)
print("Mode:      ", plan.mode)
print("Requested: ", plan.requested_changes)
print("Warnings:  ")
for w in plan.warnings:
    print("  -", w)

# Plans can be persisted to YAML and reloaded later (or via the CLI)
write_yaml(plan.model_dump(), "migration_plan.yaml")
print("\nSaved plan to migration_plan.yaml")
```

```
Index:      products
Mode:       drop_recreate
Requested:  {'version': 1, 'changes': {'add_fields': [], 'remove_fields': [], 'update_fields': [{'name': 'embedding', 'attrs': {'datatype': 'float16'}, 'options': {}}], 'rename_fields': [], 'index': {}}}
Warnings:  
  - Index downtime is required

Saved plan to migration_plan.yaml
```

## 4. 필수 백업과 함께 마이그레이션 적용하기

실행기는 마이그레이션을 적용하기 전에 `backup_dir`을 요구합니다. 양자화의
경우 원본 벡터를 변경하기 전에 디스크에 기록합니다. `backup_dir`을 생략하거나
만들거나 쓸 수 없는 경로를 전달하면, 인덱스를 건드리기 전에
마이그레이션이 실패합니다. 반환된 보고서에는 확인된 백업 디렉터리와
사용된 백업 파일 접두사가 기록됩니다.

각 단계를 지켜보기 위해 `progress_callback`도 전달합니다.

!!! note "참고"

    이 작업은 인덱스 정의를 삭제하고 다시 만듭니다. 문서는 보존되며
    인덱스 구조와 벡터 인코딩만 변경됩니다. 마이그레이션하는 동안에는
    쓰기를 일시 중지하세요.

```python
BACKUP_DIR = "./migration_backups"

# The migration does not start without a usable backup directory.
executor = MigrationExecutor()
try:
    executor.apply(plan, redis_url=REDIS_URL, backup_dir=None)
except ValueError as exc:
    print("Missing backup_dir is rejected before migration:", exc)

BAD_BACKUP_DIR = "./not_a_backup_dir"
if os.path.isdir(BAD_BACKUP_DIR):
    os.rmdir(BAD_BACKUP_DIR)
with open(BAD_BACKUP_DIR, "w") as f:
    f.write("this file intentionally blocks directory creation")
try:
    executor.apply(plan, redis_url=REDIS_URL, backup_dir=BAD_BACKUP_DIR)
except ValueError as exc:
    print("Invalid backup_dir is rejected before migration:", exc)
finally:
    if os.path.exists(BAD_BACKUP_DIR):
        os.remove(BAD_BACKUP_DIR)

def on_progress(step, detail=None):
    print(f"[{step}] {detail or ''}")

report = executor.apply(
    plan,
    redis_url=REDIS_URL,
    backup_dir=BACKUP_DIR,
    batch_size=100,
    num_workers=1,
    progress_callback=on_progress,
)

print("\nResult:           ", report.result)
print("Total duration:   ", report.timings.total_migration_duration_seconds, "s")
print("Quantize duration:", report.timings.quantize_duration_seconds, "s")
print("Schema match:     ", report.validation.schema_match)
print("Doc count match:  ", report.validation.doc_count_match)
print("Backup dir:       ", report.backup.backup_dir)
print("Backup prefixes:  ", report.backup.backup_paths)

BACKUP_PREFIX = report.backup.backup_paths[0]
```

```
Missing backup_dir is rejected before migration: A backup directory is required to apply migrations. Provide --backup-dir or backup_dir=...; migrations are not started without a backup directory.
Invalid backup_dir is rejected before migration: Could not create or access backup directory './not_a_backup_dir': [Errno 17] File exists: 'not_a_backup_dir'. A writable backup directory is required to safely migrate.
[enumerate] Enumerating indexed documents...
[enumerate] found 600 documents (0.003s)
[dump] Backing up original vectors...
[dump] 100/600 docs
[dump] 200/600 docs
[dump] 300/600 docs
[dump] 400/600 docs
[dump] 500/600 docs
[dump] 600/600 docs
[dump] done (0.009s)
[drop] Dropping index definition...
[drop] done (0.001s)
[quantize] Re-encoding vectors from backup...
[quantize] 100/600 docs
[quantize] 200/600 docs
[quantize] 300/600 docs
[quantize] 400/600 docs
[quantize] 500/600 docs
[quantize] 600/600 docs
[quantize] done (600 docs in 0.009s)
[create] Creating index with new schema...

[create] done (0.004s)
[index] Waiting for re-indexing...
[index] 22/115 docs (19%)

[index] 600/600 docs (100%)
[index] done (0.508s)
[validate] Validating migration...
[validate] done (0.01s)

Result:            succeeded
Total duration:    0.554 s
Quantize duration: 0.009 s
Schema match:      True
Doc count match:   True
Backup dir:        /Users/nitin.kanukolanu/workspace/redis-vl-python/docs/user_guide/migration_backups
Backup prefixes:   ['/Users/nitin.kanukolanu/workspace/redis-vl-python/docs/user_guide/migration_backups/migration_backup_products_0a3e27b8']
```

## 5. 백업은 어디에 있고 무엇이 들어 있나요?

백업은 `report.backup.backup_dir` 아래에 기록됩니다. 단일 워커 Hash 양자화
마이그레이션의 경우 인덱스마다 두 개의 파일이 있습니다.

- `migration_backup_<index>_<hash>.header` -- JSON: 단계 + 진행 상황 카운터
- `migration_backup_<index>_<hash>.data` -- 바이너리: 배치로 묶은 원본 벡터

`<hash>` 접미사는 인덱스 이름의 짧은 다이제스트로, 충돌을 방지합니다.
`report.backup.backup_paths`는 `.header`나 `.data` 없이 경로 접두사를
저장합니다. 다중 워커 마이그레이션은 워커마다 접두사를 하나씩
기록합니다.

감사하거나 롤백할 수 있도록 백업은 **성공한 후에도 보존됩니다**.
더 이상 필요하지 않으면 수동으로 삭제하세요.

```python
for path in sorted(glob.glob(os.path.join(report.backup.backup_dir, '*'))):
    size = os.path.getsize(path)
    print(f"{path}  ({size:,} bytes)")
```

```
/Users/nitin.kanukolanu/workspace/redis-vl-python/docs/user_guide/migration_backups/migration_backup_products_0a3e27b8.data  (47,730 bytes)
/Users/nitin.kanukolanu/workspace/redis-vl-python/docs/user_guide/migration_backups/migration_backup_products_0a3e27b8.header  (209 bytes)
```

```python
from redisvl.migration.backup import VectorBackup

# load() takes the path prefix, without .header or .data.
backup = VectorBackup.load(BACKUP_PREFIX)
h = backup.header
print("backup prefix:             ", BACKUP_PREFIX)
print("index_name:                ", h.index_name)
print("phase:                     ", h.phase)
print("batch_size:                ", h.batch_size)
print("dump_completed_batches:    ", h.dump_completed_batches)
print("quantize_completed_batches:", h.quantize_completed_batches)
```

```
backup prefix:              /Users/nitin.kanukolanu/workspace/redis-vl-python/docs/user_guide/migration_backups/migration_backup_products_0a3e27b8
index_name:                 products
phase:                      completed
batch_size:                 100
dump_completed_batches:     6
quantize_completed_batches: 6
```

## 6. 크래시에 안전한 재개와 체크포인트

크래시, 네트워크 끊김 또는 `Ctrl+C`로 마이그레이션이 중단되면 같은
`backup_dir`로 같은 명령을 다시 실행하기만 하면 됩니다. 실행기는 백업
헤더를 로드하고, 계획된 원본 인덱스에 속하는지 검증하고, 완료되지 않은
다음 배치부터 계속합니다.

헤더는 단일 인덱스 마이그레이션의 체크포인트입니다.

- `phase`는 이전 실행이 멈춘 지점을 보여 줍니다: `dump`, `ready`, `active` 또는 `completed`
- `dump_completed_batches`는 `.data`에 안전하게 기록된 원본 벡터 배치 수를 셉니다
- `quantize_completed_batches`는 이미 다시 인코딩되어 Redis에 다시 쓰인 배치 수를 셉니다

```bash
# Re-running the same CLI command resumes automatically:
rvl migrate apply --plan migration_plan.yaml \
  --backup-dir ./migration_backups --url redis://localhost:6379
```

배치 마이그레이션은 같은 인덱스별 백업 헤더에 더해, 현재 인덱스, 완료된
인덱스, 실패한 인덱스, `backup_dir`을 기록하는 배치 상태 YAML 파일을
사용합니다. 체크포인트와 백업 파일이 함께 유지되도록 재개 시 다른 백업
디렉터리는 거부됩니다.

`phase`가 `completed`이면, 라이브 인덱스가 이미 대상 스키마와 일치하는 경우
다시 실행해도 안전합니다. 실행기는 완료된 백업을 감지하고, 완료된 작업을
건너뛰고, 이미 만들어진 인덱스를 그대로 둡니다. 롤백하여 라이브 인덱스가
다시 원본 스키마로 돌아갔다면, 이전에 완료된 백업은 새 마이그레이션 실행에
맞지 않는 오래된 것입니다. 실행기는 그 체크포인트를 버리고 새 백업을
기록합니다.

```python
skip = backup.header.quantize_completed_batches
print(f"Checkpoint says {skip} batch(es) were already quantized.")
print(f"Current phase: {backup.header.phase}")

print("\nRe-running apply with the same backup_dir to exercise resume detection...")
resume_report = executor.apply(
    plan,
    redis_url=REDIS_URL,
    backup_dir=BACKUP_DIR,
    batch_size=100,
    num_workers=1,
    progress_callback=on_progress,
)
print("Resume result:     ", resume_report.result)
print("Resume backup dir: ", resume_report.backup.backup_dir)
print("Resume prefixes:   ", resume_report.backup.backup_paths)
```

```
Checkpoint says 6 batch(es) were already quantized.
Current phase: completed

Re-running apply with the same backup_dir to exercise resume detection...
[enumerate] skipped (resume from backup)
[drop] skipped (already dropped)
[quantize] skipped (already completed)
[create] Creating index with new schema...
[create] done (0.004s)
[index] Waiting for re-indexing...
[index] 600/600 docs (100%)
[index] done (0.001s)
[validate] Validating migration...
[validate] done (0.008s)
Resume result:      succeeded
Resume backup dir:  /Users/nitin.kanukolanu/workspace/redis-vl-python/docs/user_guide/migration_backups
Resume prefixes:    ['/Users/nitin.kanukolanu/workspace/redis-vl-python/docs/user_guide/migration_backups/migration_backup_products_0a3e27b8']
```

## 7. 양자화된 인덱스 확인하기

문서는 보존되었고 `embedding` 필드는 이제 `float16`입니다.
라이브 인덱스에 다시 연결하고 (새 데이터 타입에 맞게 쿼리 벡터를
인코딩하여) 벡터 쿼리를 실행합니다.

```python
restored = SearchIndex.from_existing(INDEX_NAME, redis_url=REDIS_URL)
emb = next(f for f in restored.schema.to_dict()['fields'] if f['name'] == 'embedding')
print("embedding datatype now:", emb['attrs']['datatype'])

q = VectorQuery(
    vector=vectors[0].tolist(),
    vector_field_name="embedding",
    return_fields=["name", "category"],
    dtype="float16",
    num_results=3,
)
for r in restored.query(q):
    print(r["name"], "| category:", r["category"], "| dist:", r["vector_distance"])
```

```
embedding datatype now: float16
product 0 | category: electronics | dist: 0
product 223 | category: books | dist: 0.0458984375
product 23 | category: books | dist: 0.04736328125
```

## 8. 백업에서 원본 벡터 복구하기(롤백)

백업에는 원본 `float32` 바이트가 들어 있으므로 마이그레이션 전의 벡터
데이터를 복구할 수 있습니다. CLI는 한 줄 명령을 제공합니다.

```bash
rvl migrate rollback --backup-dir ./migration_backups \
  --index products --url redis://localhost:6379
```

다음은 이에 해당하는 **Python API**입니다. 백업 배치를 순회하면서 `HSET`으로
원본 바이트를 다시 씁니다. 롤백은 **데이터만** 복원하므로, 이후 인덱스
인코딩이 복원된 벡터와 다시 일치하도록 원본 인덱스 정의를 다시
만드세요.

```python
client = restored.client

restored_count = 0
for batch_keys, originals in backup.iter_batches():
    pipe = client.pipeline(transaction=False)
    for key in batch_keys:
        if key in originals:
            for field_name, original_bytes in originals[key].items():
                pipe.hset(key, field_name, original_bytes)
                restored_count += 1
    pipe.execute()

print(f"Restored original bytes for {restored_count} vector field(s)")

# Recreate the ORIGINAL float32 index definition over the restored data
original_index = SearchIndex.from_dict(schema, redis_url=REDIS_URL)
original_index.create(overwrite=True, drop=False)

check = SearchIndex.from_existing(INDEX_NAME, redis_url=REDIS_URL)
emb = next(f for f in check.schema.to_dict()['fields'] if f['name'] == 'embedding')
print("embedding datatype after rollback:", emb['attrs']['datatype'])
```

```
Restored original bytes for 600 vector field(s)
embedding datatype after rollback: float32
```

## 9. 마법사로 마이그레이션 만들고 적용하기

탐색적인 작업에서는 `MigrationWizard`가 같은 스키마 패치와 마이그레이션 계획을
대화형으로 만들 수 있습니다. 노트북에서는 셀이 차단되지 않고 실행될 수 있도록
답변을 스크립트로 작성합니다. 아래 순서의 의미는 다음과 같습니다. 필드를
업데이트하고, `embedding`을 선택하고, 현재 알고리즘을 유지하고, 데이터 타입을
`float16`으로 변경하고, 거리 지표를 유지한 다음 마칩니다.

마법사는 여전히 패치와 계획만 만듭니다. 계획을 적용하는 것은 별도로 검토하는
단계로 남아 있으며 `backup_dir`도 여전히 필요합니다.

```python
import builtins
import copy
from contextlib import contextmanager

from redisvl.migration import MigrationWizard
from redisvl.migration.utils import wait_for_index_ready

WIZARD_INDEX_NAME = "wizard_products"
WIZARD_PREFIX = "wizard_product"
WIZARD_PATCH_PATH = "wizard_schema_patch.yaml"
WIZARD_PLAN_PATH = "wizard_migration_plan.yaml"
WIZARD_TARGET_SCHEMA_PATH = "wizard_target_schema.yaml"
WIZARD_BACKUP_DIR = "./wizard_migration_backups"

wizard_schema = copy.deepcopy(schema)
wizard_schema["index"]["name"] = WIZARD_INDEX_NAME
wizard_schema["index"]["prefix"] = WIZARD_PREFIX

# Start from a clean wizard demo index and keyspace.
try:
    existing_wizard_index = SearchIndex.from_existing(
        WIZARD_INDEX_NAME, redis_url=REDIS_URL
    )
    existing_wizard_index.delete(drop=True)
except Exception:
    pass
delete_matching(client, f"{WIZARD_PREFIX}:*")

wizard_index = SearchIndex.from_dict(wizard_schema, redis_url=REDIS_URL)
wizard_index.create()
wizard_index.load(data, id_field=None)
wait_for_index_ready(wizard_index)
print(f"Loaded {N_DOCS} documents into '{WIZARD_INDEX_NAME}'")

@contextmanager
def scripted_inputs(answers):
    original_input = builtins.input
    iterator = iter(answers)

    def fake_input(prompt=""):
        answer = next(iterator)
        print(f"{prompt}{answer}")
        return answer

    builtins.input = fake_input
    try:
        yield
    finally:
        builtins.input = original_input

wizard_answers = [
    "2",          # Update field
    "embedding",  # Select the vector field
    "",           # Keep algorithm
    "float16",    # Quantize datatype
    "",           # Keep distance metric
    "8",          # Finish
]

with scripted_inputs(wizard_answers):
    wizard_plan = MigrationWizard().run(
        index_name=WIZARD_INDEX_NAME,
        redis_url=REDIS_URL,
        plan_out=WIZARD_PLAN_PATH,
        patch_out=WIZARD_PATCH_PATH,
        target_schema_out=WIZARD_TARGET_SCHEMA_PATH,
    )

print("\nWizard patch:")
print(open(WIZARD_PATCH_PATH).read())
print("Wizard plan mode:", wizard_plan.mode)
print("Wizard warnings:", wizard_plan.warnings)
```

```
Loaded 600 documents into 'wizard_products'
Building a migration plan for index 'wizard_products'
Current schema:
- Index name: wizard_products
- Storage type: hash
  - name (text)
  - category (tag)
  - embedding (vector)

Choose an action:
1. Add field        (text, tag, numeric, geo)
2. Update field     (sortable, weight, separator, vector config)
3. Remove field
4. Rename field     (rename field in all documents)
5. Rename index     (change index name)
6. Change prefix    (rename all keys)
7. Preview patch    (show pending changes as YAML)
8. Finish
Enter a number: 2
Updatable fields:
1. name (text)
2. category (tag)
3. embedding (vector)
Select a field to update by number or name: embedding
Current vector config for 'embedding':
  algorithm: FLAT
  datatype: float32
  distance_metric: cosine
  dims: 8 (cannot be changed)

Leave blank to keep current value.
  Algorithm: vector search method (FLAT=brute force, HNSW=graph, SVS-VAMANA=compressed graph)
Algorithm [current: FLAT]: 
  Datatype: float16, float32, bfloat16, float64, int8, uint8
            (float16 reduces memory ~50%, int8/uint8 reduce ~75%)
Datatype [current: float32]: float16
  Distance metric: how similarity is measured (cosine, l2, ip)
Distance metric [current: cosine]: 

Choose an action:
1. Add field        (text, tag, numeric, geo)
2. Update field     (sortable, weight, separator, vector config)
3. Remove field
4. Rename field     (rename field in all documents)
5. Rename index     (change index name)
6. Change prefix    (rename all keys)
7. Preview patch    (show pending changes as YAML)
8. Finish
Enter a number: 8

Wizard patch:
version: 1
changes:
  add_fields: []
  remove_fields: []
  update_fields:
  - name: embedding
    attrs:
      datatype: float16
    options: {}
  rename_fields: []
  index: {}

Wizard plan mode: drop_recreate
Wizard warnings: ['Index downtime is required']
```

```python
wizard_report = MigrationExecutor().apply(
    wizard_plan,
    redis_url=REDIS_URL,
    backup_dir=WIZARD_BACKUP_DIR,
    batch_size=100,
    num_workers=1,
)

wizard_live = SearchIndex.from_existing(WIZARD_INDEX_NAME, redis_url=REDIS_URL)
wizard_embedding = next(
    f for f in wizard_live.schema.to_dict()["fields"] if f["name"] == "embedding"
)

print("Wizard migration result:", wizard_report.result)
print("Wizard schema match:    ", wizard_report.validation.schema_match)
print("Wizard doc count match: ", wizard_report.validation.doc_count_match)
print("Wizard backup dir:      ", wizard_report.backup.backup_dir)
print("Wizard backup prefixes: ", wizard_report.backup.backup_paths)
print("Wizard embedding dtype: ", wizard_embedding["attrs"]["datatype"])
```

```
Wizard migration result: succeeded
Wizard schema match:     True
Wizard doc count match:  True
Wizard backup dir:       /Users/nitin.kanukolanu/workspace/redis-vl-python/docs/user_guide/wizard_migration_backups
Wizard backup prefixes:  ['/Users/nitin.kanukolanu/workspace/redis-vl-python/docs/user_guide/wizard_migration_backups/migration_backup_wizard_products_def8cdf8']
Wizard embedding dtype:  float16
```

## 10. 정리(선택 사항)

데모 인덱스와 이 노트북이 만든 아티팩트를 제거합니다. 프로덕션에서는
롤백이 더 이상 필요하지 않다고 확신할 때만 백업을
삭제하세요.

```python
delete_matching(client, "product:*")
if check.exists():
    check.delete(drop=False)

delete_matching(client, f"{WIZARD_PREFIX}:*")
if wizard_live.exists():
    wizard_live.delete(drop=False)

for backup_dir in (report.backup.backup_dir, wizard_report.backup.backup_dir):
    for f in glob.glob(os.path.join(backup_dir, '*')):
        os.remove(f)
    if os.path.isdir(backup_dir):
        os.rmdir(backup_dir)

for f in (
    "schema_patch.yaml",
    "migration_plan.yaml",
    "not_a_backup_dir",
    WIZARD_PATCH_PATH,
    WIZARD_PLAN_PATH,
    WIZARD_TARGET_SCHEMA_PATH,
):
    if os.path.exists(f):
        os.remove(f)
print("Cleaned up demo indexes, demo keys, backups, and YAML files")
```

```
Cleaned up demo indexes, demo keys, backups, and YAML files
```

## 자세히 알아보기

- [인덱스 마이그레이션하기(방법 안내)](migrate-indexes.md) -- 전체 CLI
    워크플로, 배치 마이그레이션, 성능 튜닝, 문제 해결
- [인덱스 마이그레이션(개념)](../../concepts/index-migrations.md) -- 모드,
    지원하는 변경과 차단된 변경, 백업 내부 구조, 동기와 비동기 비교
- 매우 큰 데이터 집합의 경우 `num_workers > 1`과 비동기 실행기
    (`AsyncMigrationExecutor`)를 사용하여 재인코딩을 병렬화하세요.
