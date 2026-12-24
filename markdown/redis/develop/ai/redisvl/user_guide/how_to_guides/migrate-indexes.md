<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/migrate-indexes/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 인덱스 마이그레이션하기

!!! warning "경고"

    인덱스 마이그레이터는 **실험적** 기능입니다. API, CLI 명령, 디스크 형식(계획, 체크포인트, 백업)은 향후 릴리스에서 변경될 수 있습니다. 프로덕션 인덱스에 적용하기 전에 마이그레이션 계획을 주의 깊게 검토하세요.

이 안내서에서는 RedisVL 마이그레이터를 사용하여 인덱스 스키마를 안전하게 변경하는 방법을 보여 줍니다.

## 빠른 시작

명령 4개로 인덱스에 필드를 추가합니다.

```bash
# 1. See what indexes exist
rvl index listall --url redis://localhost:6379

# 2. Use the wizard to build a migration plan
rvl migrate wizard --index myindex --url redis://localhost:6379

# 3. Apply the migration
rvl migrate apply --plan migration_plan.yaml --backup-dir ./migration_backups --url redis://localhost:6379

# 4. Verify the result
rvl migrate validate --plan migration_plan.yaml --url redis://localhost:6379
```

## 필수 조건

- Search 모듈이 있는 Redis(Redis Stack, Redis Cloud 또는 Redis Software)
- 마이그레이션할 기존 인덱스
- `redisvl` 설치(`pip install redisvl`)

```bash
# Local development with Redis 8.0+ (recommended for full feature support)
docker run -d --name redis -p 6379:6379 redis:8.0
```

**참고:** INT8/UINT8 벡터 데이터 타입에는 Redis 8.0 이상이 필요합니다. SVS-VAMANA 알고리즘에는 Redis 8.2 이상과 Intel AVX-512 하드웨어가 필요합니다.

## 동작 방식

모든 마이그레이션은 같은 3단계 흐름을 따릅니다. **무엇이 바뀌는지 설명하고**(패치),
**계획을 생성하고**(패치와 라이브 스키마를 비교), **계획을 실행합니다**.

### 단일 인덱스 흐름: wizard/plan 후 apply

```default
wizard (interactive)                   plan (non-interactive)
        |                                    |
        v                                    v
  SchemaPatch YAML  <----or---->  SchemaPatch YAML
        |                                    |
        +------ planner.create_plan() -------+
                       |
                       v
              MigrationPlan YAML
                       |
                       v
              executor.apply()
                       |
                       v
              MigrationReport YAML
```

**1단계: SchemaPatch를 만듭니다.**
패치는 전체 대상 스키마가 아니라 *변경하려는 것*을 선언하는 작은 YAML 파일입니다.
`rvl migrate wizard`로 대화형으로 만들거나 직접 작성할 수 있습니다. 패치에는
다섯 개의 절이 있으며 각각 선택 사항입니다.

| 패치 절 | 하는 일 |
|-----------------|--------------------------------------------------------------------------------------------|
| `add_fields`    | 인덱스에 새 필드 정의를 추가 |
| `remove_fields` | 인덱스에서 필드를 제거(문서 데이터는 유지되며 더 이상 인덱싱되지 않을 뿐임) |
| `rename_fields` | 인덱스 스키마와 모든 문서에서 필드 이름을 변경(이전 이름 HGET, 새 이름 HSET, 이전 이름 HDEL) |
| `update_fields` | 필드 속성 수정: 알고리즘, 데이터 타입, 거리 지표, 정렬 가능 여부, 구분자 등 |
| `index`         | 인덱스 이름이나 키 접두사를 변경 |

**2단계: MigrationPlan을 생성합니다.**
플래너는 Redis에 연결하여 라이브 인덱스 스키마와 통계의 스냅샷을 만든 다음,
패치를 소스 스키마에 병합하여 `merged_target_schema`를 생성합니다.
모든 변경 사항을 지원됨 또는 차단됨으로 분류하고 이름 변경 작업을 추출합니다.

계획 YAML에는 다음이 포함됩니다.

- `source`: 계획 시점의 라이브 인덱스를 고정한 스냅샷(스키마, 통계, 키 샘플, 접두사)
- `requested_changes`: 적용된 패치
- `merged_target_schema`: 소스 + 패치 = 마이그레이션 후 인덱스의 모습
- `diff_classification`: 마이그레이션이 지원되는지 여부와 차단된 이유
- `rename_operations`: 추출된 인덱스 이름 변경, 접두사 변경, 필드 이름 변경
- `warnings`: 중요한 참고 사항(필요한 다운타임, 손실 양자화 등)

인덱스마다 소스 스키마가 다르므로 같은 패치라도 인덱스마다 다른 계획이 생성됩니다.

**3단계: 적용합니다.**
실행기가 계획을 읽고 마이그레이션 단계를 실행합니다.

1. 키 열거(소스 접두사로 SCAN)
2. 필드 이름 변경(파이프라인으로 HGET/HSET/HDEL)
3. 해시 벡터 바이트를 양자화할 경우 벡터 백업 준비
4. 인덱스 삭제(FT.DROPINDEX, 문서는 보존됨)
5. 키 접두사 이름 변경(RENAME, 클러스터의 경우 DUMP/RESTORE)
6. 백업에서 벡터 양자화(파이프라인으로 읽기/변환/쓰기)
7. 인덱스 생성(병합된 대상 스키마로 FT.CREATE)
8. 다시 인덱싱이 완료될 때까지 대기
9. 검증(문서 수, 스키마 일치, 키 샘플)

적용을 시작하기 전에 `--backup-dir` / `backup_dir`이 필요합니다. 양자화의
경우 이 디렉터리에 재개와 롤백을 위한 원본 벡터 바이트를 저장합니다.
인덱스 전용 마이그레이션의 경우에도 디렉터리를 검증하고 보고서에
기록하지만 벡터 백업 파일은 기록하지 않습니다.

!!! warning "경고"

    해시 벡터 양자화는 양자화할 Redis 키가 이전 벡터 데이터 타입을 기대하는
    다른 라이브 RediSearch 인덱스에서도 인덱싱되지 않는 경우에만
    지원됩니다. 양자화는 문서 자체의 벡터 바이트를 다시 씁니다. 같은 키를
    포함하는 다른 인덱스는 이 새 바이트를 보게 되며, 알림 없이 문서를
    삭제하거나 인덱싱에 실패할 수 있습니다. 같은 문서를 여러 인덱스에서
    의도적으로 공유한다면 이러한 양자화 변경에 마이그레이터를 사용하지
    마세요. 새 키나 필드를 만들고 영향을 받는 모든 인덱스 스키마를 조율하는
    애플리케이션 수준 마이그레이션을 사용하세요.

### 배치 흐름: wizard/plan 후 batch-plan, 그다음 batch-apply

여러 인덱스에 같은 변경 사항을 적용하려면 다음과 같이 합니다.

```default
SchemaPatch YAML  (shared, written once)
        |
        v
batch_planner.create_batch_plan()
  for each index:
    snapshot live schema
    merge patch into source
    if applicable: write per-index MigrationPlan
    if not: mark skip_reason
        |
        v
BatchPlan YAML
  shared_patch: { ... }
  indexes:
    - name: idx_a, applicable: true, plan_path: plans/idx_a.yaml
    - name: idx_b, applicable: true, plan_path: plans/idx_b.yaml
    - name: idx_c, applicable: false, skip_reason: "field not found"
        |
        v
batch_executor.apply()
  for each applicable index (sequentially):
    executor.apply(per_index_plan)
```

배치 플래너는 **하나의 공유 패치**를 받아 모든 대상 인덱스에 대해 테스트합니다.
패치가 적용되지 않는 인덱스(예: 해당 인덱스에 없는 필드를 참조하거나
변경이 차단된 경우)는 `skip_reason`과 함께 `applicable: false`로 표시되고
적용 중에 건너뜁니다. 적용 가능한 각 인덱스에는 디스크에 기록된 자체 전체 `MigrationPlan`이 생깁니다.

즉 `batch-apply`를 실행하기 전에 인덱스별 계획을 각각 검토할 수 있습니다.

## 1단계: 사용 가능한 인덱스 찾기

```bash
rvl index listall --url redis://localhost:6379
```

**출력 예:**

```default
Indices:
  1. products_idx
  2. users_idx
  3. orders_idx
```

## 2단계: 스키마 변경 만들기

다음 방법 중 하나를 선택합니다.

### 옵션 A: 마법사 사용하기(권장)

마법사가 마이그레이션을 대화형으로 만드는 과정을 안내합니다. 다음을 실행합니다.

```bash
rvl migrate wizard --index myindex --url redis://localhost:6379
```

**마법사 세션 예(필드 추가):**

```text
Building a migration plan for index 'myindex'
Current schema:
- Index name: myindex
- Storage type: hash
  - title (text)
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
Enter a number: 1

Field name: category
Field type options: text, tag, numeric, geo
Field type: tag
  Sortable: enables sorting and aggregation on this field
Sortable [y/n]: n
  Separator: character that splits multiple values (default: comma)
Separator [leave blank to keep existing/default]: |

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

Migration plan written to /path/to/migration_plan.yaml
Mode: drop_recreate
Supported: True
Warnings:
- Index downtime is required
```

**마법사 세션 예(벡터 양자화):**

```text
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
1. title (text)
2. embedding (vector)
Select a field to update by number or name: 2

Current vector config for 'embedding':
  algorithm: HNSW
  datatype: float32
  distance_metric: cosine
  dims: 384 (cannot be changed)
  m: 16
  ef_construction: 200

Leave blank to keep current value.
  Algorithm: vector search method (FLAT=brute force, HNSW=graph, SVS-VAMANA=compressed graph)
Algorithm [current: HNSW]:
  Datatype: float16, float32, bfloat16, float64, int8, uint8
            (float16 reduces memory ~50%, int8/uint8 reduce ~75%)
Datatype [current: float32]: float16
  Distance metric: how similarity is measured (cosine, l2, ip)
Distance metric [current: cosine]:
  M: number of connections per node (higher=better recall, more memory)
M [current: 16]:
  EF_CONSTRUCTION: build-time search depth (higher=better recall, slower build)
EF_CONSTRUCTION [current: 200]:

Choose an action:
...
8. Finish
Enter a number: 8

Migration plan written to /path/to/migration_plan.yaml
Mode: drop_recreate
Supported: True
```

### 옵션 B: 스키마 패치 작성하기(YAML)

`schema_patch.yaml`을 직접 만듭니다.

```yaml
version: 1
changes:
  add_fields:
    - name: category
      type: tag
      path: $.category
      attrs:
        separator: "|"
  remove_fields:
    - legacy_field
  update_fields:
    - name: title
      attrs:
        sortable: true
    - name: embedding
      attrs:
        datatype: float16        # quantize vectors
        algorithm: HNSW
        distance_metric: cosine
```

그런 다음 계획을 생성합니다.

```bash
rvl migrate plan \
  --index myindex \
  --schema-patch schema_patch.yaml \
  --url redis://localhost:6379 \
  --plan-out migration_plan.yaml
```

### 옵션 C: 대상 스키마 제공하기

전체 대상 스키마가 있다면 직접 사용합니다.

```bash
rvl migrate plan \
  --index myindex \
  --target-schema target_schema.yaml \
  --url redis://localhost:6379 \
  --plan-out migration_plan.yaml
```

## 3단계: 마이그레이션 계획 검토하기

적용하기 전에 `migration_plan.yaml`을 검토합니다.

```yaml
# migration_plan.yaml (example)
version: 1
mode: drop_recreate

source:
  schema_snapshot:
    index:
      name: myindex
      prefix: "doc:"
      storage_type: json
    fields:
      - name: title
        type: text
      - name: embedding
        type: vector
        attrs:
          dims: 384
          algorithm: hnsw
          datatype: float32
  stats_snapshot:
    num_docs: 10000
  keyspace:
    prefixes: ["doc:"]
    key_sample: ["doc:1", "doc:2", "doc:3"]

requested_changes:
  add_fields:
    - name: category
      type: tag

diff_classification:
  supported: true
  blocked_reasons: []

rename_operations:
  rename_index: null
  change_prefix: null
  rename_fields: []

merged_target_schema:
  index:
    name: myindex
    prefix: "doc:"
    storage_type: json
  fields:
    - name: title
      type: text
    - name: category
      type: tag
    - name: embedding
      type: vector
      attrs:
        dims: 384
        algorithm: hnsw
        datatype: float32

warnings:
  - "Index downtime is required"
```

**확인할 주요 필드:**

- `diff_classification.supported` - 진행하려면 `true`여야 함
- `diff_classification.blocked_reasons` - 비어 있어야 함
- `warnings` - 마이그레이션에 대한 최상위 경고
- `merged_target_schema` - 마이그레이션 후의 최종 스키마

## 다운타임 요구 사항 이해하기

**매우 중요**: `drop_recreate` 마이그레이션 중에 애플리케이션은 다음을 해야 합니다.

| 요구 사항 | 설명 |
|------------------|----------------------------------------------------------|
| **읽기 일시 중지** | 마이그레이션 중에는 인덱스를 사용할 수 없음 |
| **쓰기 일시 중지** | 마이그레이션 중의 쓰기는 누락되거나 충돌을 일으킬 수 있음 |

### 읽기와 쓰기를 모두 일시 중지해야 하는 이유

- **읽기**: 인덱스 정의가 삭제되고 다시 생성됩니다. 이 기간의 모든 쿼리는 실패합니다.
- **쓰기**: Redis는 모든 쓰기에서 인덱스를 동기적으로 업데이트합니다. 인덱스가 삭제된 동안 앱이 문서를 기록하면 해당 쓰기는 인덱싱되지 않습니다. 또한 벡터를 양자화하는 경우(float32 → float16) 동시 쓰기가 마이그레이션의 재인코딩 과정과 충돌할 수 있습니다.

### "다운타임"의 의미

| 다운타임 유형 | 읽기 | 쓰기 | 안전한가? |
|----------------------------|---------|------------|---------|
| 완전 정지(권장) | 중지됨 | 중지됨 | **예** |
| 읽기만 일시 중지 | 중지됨 | 계속됨 | **아니요** |
| 활성 | 활성 | 활성 | **아니요** |

### 중단된 마이그레이션에서 복구하기

| 중단 지점 | 문서 | 인덱스 | 복구 |
|-----------------------------------|---------------------|------------|-----------------------------------------------------------|
| 삭제 후, 양자화 전 | 변경되지 않음 | **없음** | 같은 `--backup-dir`로 apply를 다시 실행 |
| 양자화 중 | 부분적으로 양자화됨 | **없음** | 같은 `--backup-dir`로 다시 실행하여 마지막 배치부터 재개 |
| 양자화 후, 생성 전 | 양자화됨 | **없음** | apply를 다시 실행(인덱스를 다시 생성함) |
| 생성 후 | 올바름 | 재구축 중 | 인덱스가 준비될 때까지 대기 |

`drop_recreate` 모드는 기반 문서를 **절대 삭제하지 않습니다**. `--backup-dir`은 apply에 필요하며 벡터 양자화에 대해 충돌에 안전한 복구를 가능하게 합니다. 아래의 [충돌에 안전한 양자화 재개]()를 참고하세요.

## 4단계: 마이그레이션 적용하기

`apply` 명령이 마이그레이션을 실행합니다. 삭제 후 재생성 과정에서 인덱스를 일시적으로 사용할 수 없습니다.

```bash
rvl migrate apply \
  --plan migration_plan.yaml \
  --url redis://localhost:6379 \
  --backup-dir ./migration_backups \
  --report-out migration_report.yaml \
  --benchmark-out benchmark_report.yaml
```

### `apply`가 하는 일

마이그레이션 실행기는 다음 순서를 따릅니다.

**1단계: 키 열거**(수정하기 전)

- 소스 인덱스에 속한 모든 문서 키를 찾습니다
- 효율적인 열거를 위해 `FT.AGGREGATE WITHCURSOR`를 사용합니다
- 인덱스에 인덱싱 실패가 있으면 `SCAN`으로 대체합니다
- 키는 양자화나 이름 변경 작업을 위해 메모리에 저장됩니다

**2단계: 필드 이름 변경**(필드 이름을 변경하는 경우)

- 소스 인덱스를 삭제하기 전에 문서 필드 이름을 변경합니다
- 해시 저장소에는 파이프라인으로 `HGET`/`HSET`/`HDEL`을, JSON 저장소에는 JSON 경로 업데이트를 사용합니다
- 계획에 필드 이름 변경 작업이 없으면 건너뜁니다

**3단계: 원본 벡터 백업**(해시 벡터 바이트를 양자화할 경우)

- 단일 워커 해시 양자화는 인덱스를 삭제하기 전에 원본 벡터 바이트를 `<backup-dir>`에 기록합니다
- 다중 워커 해시 양자화는 삭제 후 양자화 단계에서 워커별 백업 샤드를 기록합니다
- JSON 데이터 타입 변경과 인덱스 전용 마이그레이션은 `--backup-dir`을 검증하고 기록하지만 벡터 백업 파일은 쓰지 않습니다

**4단계: 소스 인덱스 삭제**

- `FT.DROPINDEX`를 실행하여 인덱스 구조를 제거합니다
- **기반 문서는 Redis에 그대로 남아 있습니다** - 인덱스 메타데이터만 삭제됩니다
- 이 시점 이후로는 대상 인덱스가 다시 생성되고 준비될 때까지 인덱스를 사용할 수 없습니다

**5단계: 키 이름 변경**(키 접두사를 변경하는 경우)

- 마이그레이션이 키 접두사를 변경하면 각 키의 이름을 이전 접두사에서 새 접두사로 변경합니다
- 접두사 변경이 없으면 건너뜁니다

**6단계: 벡터 양자화**(해시 벡터 데이터 타입을 변경하는 경우)

- 열거된 키 목록의 각 문서에 대해 다음을 수행합니다.

    - 문서를 읽습니다(이전 벡터 포함)
    - 벡터를 새 데이터 타입으로 변환합니다(예: float32 → float16)
    - 변환된 벡터를 같은 문서에 다시 씁니다

- Redis 파이프라인을 사용하여 500개 단위 배치로 문서를 처리합니다
- JSON 저장소의 경우 건너뜁니다(벡터는 재생성 시 자동으로 다시 인덱싱됨)
- **백업 지원**: `--backup-dir`이 필요하며 벡터 양자화에 대해 충돌에 안전한 복구와 롤백을 가능하게 합니다
- **공유 키 제한 사항**: 같은 Redis 키가 이전 벡터 데이터 타입을 기대하는
    다른 라이브 인덱스에서도 인덱싱되는 경우 지원되지 않습니다

**7단계: 대상 인덱스 생성**

- 병합된 대상 스키마로 `FT.CREATE`를 실행합니다
- Redis가 기존 문서의 백그라운드 인덱싱을 시작합니다

**8단계: 다시 인덱싱 대기**

- 인덱싱이 완료될 때까지 `FT.INFO`를 폴링합니다
- 완료되면 인덱스를 쿼리에 사용할 수 있습니다

**요약**: 마이그레이션은 모든 문서를 보존하고, 인덱스 구조만 삭제하고, 문서 수준 변환(양자화, 이름 변경)을 수행한 다음, 새 스키마로 인덱스를 다시 생성합니다.

### 대규모 마이그레이션을 위한 비동기 실행

대규모 마이그레이션(특히 벡터 양자화가 포함된 경우)에는 `--async` 플래그를 사용합니다.

```bash
rvl migrate apply \
  --plan migration_plan.yaml \
  --async \
  --backup-dir ./migration_backups \
  --url redis://localhost:6379
```

**비동기가 되는 것:**

- 양자화 중의 문서 열거(인덱스별 열거에 `FT.AGGREGATE WITHCURSOR`를 사용하고, 인덱싱 실패가 있는 경우에만 SCAN으로 대체)
- 벡터 읽기/쓰기 작업(순차 비동기 HGET, 파이프라인을 통한 배치 HSET)
- 인덱스 준비 상태 폴링(차단하는 대신 `asyncio.sleep()` 사용)
- 검증 확인

**동기로 유지되는 것:**

- CLI 프롬프트와 사용자 상호 작용
- YAML 파일 읽기/쓰기
- 진행률 표시

**비동기를 사용해야 할 때:**

- 수백만 개의 벡터를 양자화할 때(float32에서 float16으로)
- 비동기 애플리케이션에 통합할 때

대부분의 마이그레이션(인덱스 전용 변경, 작은 데이터 집합)에는 동기 모드로 충분하며 더 단순합니다.

비동기와 동기에 대한 자세한 지침은 [인덱스 마이그레이션](../../concepts/index-migrations.md)을 참고하세요.

### 충돌에 안전한 양자화 재개

벡터 양자화(예: float32에서 float16으로)로 큰 데이터 집합을 마이그레이션할 때 재인코딩 단계는 몇 분 또는 몇 시간이 걸릴 수 있습니다. 프로세스가 중단되었을 때(충돌, 네트워크 끊김, OOM 종료) 처음부터 다시 시작하고 싶지는 않을 것입니다. `--backup-dir` 플래그는 충돌에 안전한 복구를 가능하게 합니다.

#### 동작 방식

해시 벡터 데이터 타입 변경의 경우 마이그레이터는 원본 벡터 바이트를 변경하기 전에 디스크에 저장합니다. 단일 워커 마이그레이션은 두 개의 파일을 만듭니다.

```default
<backup-dir>/
  migration_backup_<index_name>.header   # JSON: phase, progress counters, field metadata
  migration_backup_<index_name>.data     # Binary: length-prefixed batches of original vectors
```

다중 워커 마이그레이션은 표준 백업 경로에 `.manifest` 파일도 만듭니다.
매니페스트는 워커 샤드 경로와 키 슬라이스를 기록하므로, 소스 인덱스가
이미 삭제되었더라도 재시도가 재개될 수 있습니다.

**헤더 파일**은 상태 머신을 통해 진행 상황을 추적하는 작은 JSON 파일입니다.

```default
dump → ready → index_dropped → active → completed → target_created → validated
```

- **dump**: 원본 벡터를 Redis에서 읽어 한 번에 한 배치씩 데이터 파일에 기록하는 중
- **ready**: 모든 원본 벡터가 백업됨. 소스 인덱스는 아직 라이브 상태일 수 있음
- **index_dropped**: 소스 인덱스 정의가 삭제되었지만 벡터가 모두 다시 기록되지는 않음
- **active**: 양자화가 진행 중. 헤더는 어떤 배치가 Redis에 다시 기록되었는지 추적함
- **completed**: 모든 배치가 양자화됨. 대상 인덱스 생성이 아직 보류 중일 수 있음
- **target_created**: 대상 인덱스가 다시 생성되었고 Redis가 다시 인덱싱 중이거나 검증 준비가 됨
- **validated**: 마이그레이션 후 검증을 통과함

헤더는 모든 배치 후에 원자적으로 업데이트되므로(임시 파일 + 이름 변경) 충돌로 인해 손상되는 일은 없습니다.

**데이터 파일**은 추가 전용 바이너리입니다. 각 배치는 4바이트 빅엔디언 길이 접두사와 그 뒤의 피클된 블롭으로 저장되며, 블롭에는 배치의 키와 원본 벡터 바이트가 들어 있습니다.

재개할 때 실행기는 헤더를 로드하고, 이미 양자화된 배치 수(`quantize_completed_batches`)를 확인하고, 데이터 파일에서 건너뛰어 완료되지 않은 다음 배치부터 계속합니다.

**디스크 사용량:** 대략 `num_docs × dims × bytes_per_element`입니다. 예를 들어 768차원 float32 벡터가 있는 문서 100만 개는 약 2.9 GB입니다.

#### 단계별: 충돌에 안전한 재개 사용하기

**1. 디스크 공간을 추정합니다(드라이 런, 변경 없음).**

```bash
rvl migrate estimate --plan migration_plan.yaml
```

출력 예:

```text
Pre-migration disk space estimate:
  Index: products_idx (1,000,000 documents)
  Vector field 'embedding': 768 dims, float32 -> float16

  RDB snapshot (BGSAVE):        ~2.87 GB
  AOF growth:                  not estimated (pass aof_enabled=True if AOF is on)
  Total new disk required:      ~2.87 GB

  Post-migration memory savings: ~1.43 GB (50% reduction)
```

AOF가 활성화된 경우:

```bash
rvl migrate estimate --plan migration_plan.yaml --aof-enabled
```

**2. 백업을 활성화하여 적용합니다.**

```bash
rvl migrate apply \
  --plan migration_plan.yaml \
  --backup-dir /tmp/migration_backups \
  --url redis://localhost:6379 \
  --report-out migration_report.yaml
```

`--backup-dir` 플래그는 디렉터리 경로를 받습니다. 그곳에 백업이 없으면 새로 만듭니다. (이전에 중단된 실행의) 백업이 이미 있으면 마이그레이터는 중단된 지점부터 재개합니다. `completed` 백업은 라이브 인덱스가 이미 대상 스키마와 일치할 때만 아무 작업도 하지 않는 재개로 취급합니다. 롤백 후에는 라이브 인덱스가 소스 스키마와 일치하므로, 이전의 완료된 백업은 오래된 것으로 취급하고 새 백업을 기록합니다.

**3. 프로세스가 충돌하거나 중단된 경우:**

헤더 파일에 진행 상황이 들어 있습니다.

```json
{
  "index_name": "products_idx",
  "fields": {"embedding": {"source": "float32", "target": "float16", "dims": 768}},
  "batch_size": 500,
  "phase": "active",
  "dump_completed_batches": 2000,
  "quantize_completed_batches": 900
}
```

이는 원본 벡터의 배치 2000개가 모두 백업되었고 그중 900개가 지금까지 양자화되었음을 나타냅니다.

**4. 마이그레이션을 재개합니다.**

정확히 같은 명령을 다시 실행합니다.

```bash
rvl migrate apply \
  --plan migration_plan.yaml \
  --backup-dir /tmp/migration_backups \
  --url redis://localhost:6379 \
  --report-out migration_report.yaml
```

마이그레이터는 다음을 수행합니다.

- 기존 백업을 감지하고 이미 양자화된 배치를 건너뜁니다
- 배치 901부터 양자화를 계속합니다
- `Quantize vectors: 450,000/1,000,000 docs`와 같은 진행 상황을 출력합니다

**5. 성공적으로 완료된 경우:**

백업 단계가 `completed`로 설정됩니다. 백업 파일은 마이그레이션 후 감사와 롤백을 위해 **항상 디스크에 보존됩니다**. 마이그레이션된 데이터를 확인하고 복구 경로가 더 이상 필요하지 않으면 `--backup-dir`에서 직접 삭제하세요.

#### 제한 사항

- **너비가 같은 변환**(float16에서 bfloat16으로, 또는 int8에서 uint8로)은 재개가 **지원되지 않습니다**. 이러한 변환은 바이트 너비 검사로 감지할 수 없으므로 멱등적으로 건너뛸 수 없습니다.
- **여러 인덱스에서 공유하는 키**는 해시 벡터 양자화에서 **지원되지
    않습니다**. 마이그레이터는 Redis 문서 키의 벡터 바이트를 변경합니다.
    다른 인덱스도 해당 키를 포함하고 여전히 이전 데이터 타입을 기대한다면,
    문서가 그 인덱스에서 제거되거나 다시 인덱싱에 실패할 수
    있습니다.
- **JSON 저장소**는 벡터 재인코딩이 필요하지 않습니다(Redis가 `FT.CREATE`에서 JSON 벡터를 다시 인덱싱함). 백업 디렉터리는 여전히 필요하고 검증하고 기록하지만, 벡터 백업 파일은 쓰지 않습니다.
- 백업은 마이그레이션 계획과 일치해야 합니다. 계획을 변경하면 이전 백업 디렉터리를 삭제하고 새로 시작하세요.

## 5단계: 결과 검증하기

검증은 `apply` 중에 자동으로 이루어지지만 별도로 실행할 수도 있습니다.

```bash
rvl migrate validate \
  --plan migration_plan.yaml \
  --url redis://localhost:6379 \
  --report-out migration_report.yaml
```

**검증 확인 항목:**

- 라이브 스키마가 `merged_target_schema`와 일치함
- 문서 수가 소스 스냅샷과 일치함
- 샘플링한 키가 여전히 존재함
- 인덱싱 실패가 증가하지 않음

## 지원되는 것

| 변경 | 지원 여부 | 참고 |
|----------------------------------------------------------|-------------|-------------------------------------------------------------------------------------------------------------------|
| 텍스트/태그/숫자/지리 필드 추가 | ✅          |                                                                                                                   |
| 필드 제거 | ✅          |                                                                                                                   |
| 필드 이름 변경 | ✅          | 모든 문서에서 필드 이름을 변경함 |
| 키 접두사 변경 | ✅          | RENAME 명령으로 키 이름을 변경함 |
| 인덱스 이름 변경 | ✅          | 인덱스 전용 |
| 필드를 정렬 가능하게 만들기 | ✅          |                                                                                                                   |
| 필드 옵션 변경(구분자, 어간 추출) | ✅          |                                                                                                                   |
| 벡터 알고리즘 변경(FLAT ↔ HNSW ↔ SVS-VAMANA) | ✅          | 인덱스 전용 |
| 거리 지표 변경(COSINE ↔ L2 ↔ IP) | ✅          | 인덱스 전용 |
| HNSW 매개변수 튜닝(M, EF_CONSTRUCTION) | ✅          | 인덱스 전용 |
| 벡터 양자화(float32 → float16/bfloat16/int8/uint8) | ✅          | 자동 재인코딩. 같은 Redis 키가 이전 데이터 타입을 기대하는 다른 라이브 인덱스에서 인덱싱되는 경우 지원되지 않음 |

## 차단되는 것

| 변경 | 이유 | 해결 방법 |
|-----------------------------------|-------------------------------|--------------------------------------|
| 벡터 차원 변경 | 재임베딩이 필요함 | 새 모델로 다시 임베딩하고 데이터를 다시 로드 |
| 저장소 타입 변경(해시 ↔ JSON) | 데이터 형식이 다름 | 내보내고, 변환하고, 다시 로드 |
| 새 벡터 필드 추가 | 모든 문서에 벡터가 필요함 | 먼저 벡터를 추가한 다음 마이그레이션 |

## CLI 참조

### 단일 인덱스 명령

| 명령 | 설명 |
|------------------------|-----------------------------------------------|
| `rvl migrate wizard`   | 대화형으로 마이그레이션 만들기 |
| `rvl migrate plan`     | 마이그레이션 계획 생성 |
| `rvl migrate apply`    | 마이그레이션 실행 |
| `rvl migrate estimate` | 마이그레이션의 디스크 공간 추정(드라이 런) |
| `rvl migrate validate` | 마이그레이션 결과 확인 |

### 배치 명령

| 명령 | 설명 |
|----------------------------|-------------------------------|
| `rvl migrate batch-plan`   | 배치 마이그레이션 계획 생성 |
| `rvl migrate batch-apply`  | 배치 마이그레이션 실행 |
| `rvl migrate batch-resume` | 중단된 배치 재개 |
| `rvl migrate batch-status` | 배치 진행 상황 확인 |

**공통 플래그:**

- `--url` : Redis 연결 URL
- `--index` : 마이그레이션할 인덱스 이름
- `--plan` / `--plan-out` : 마이그레이션 계획 경로
- `--async` : 대규모 마이그레이션에 비동기 실행기 사용(apply만)
- `--report-out` : 검증 보고서 경로
- `--benchmark-out` : 성능 메트릭 경로

**적용 플래그(양자화와 안정성):**

- `--backup-dir <dir>` : 필수 마이그레이션 백업 디렉터리. 해시 벡터 데이터 타입 변경은 재개와 롤백을 위해 이곳에 벡터 백업 파일을 기록합니다. 인덱스 전용 및 JSON 마이그레이션은 벡터 백업 파일을 쓰지 않고 디렉터리를 검증하고 기록합니다.
- `--batch-size <N>` : 파이프라인 배치당 키 수(기본값 500). 200에서 1000이 일반적인 값입니다.
- `--workers <N>` : 병렬 양자화 워커 수(기본값 1). 각 워커는 자체 Redis 연결을 엽니다. 지침은 [성능]()을 참고하세요.

**배치 전용 플래그:**

- `--pattern` : 인덱스 이름과 일치시킬 glob 패턴(예: `*_idx`)
- `--indexes` : 명시적 인덱스 이름 목록
- `--indexes-file` : 인덱스 이름이 들어 있는 파일(한 줄에 하나)
- `--schema-patch` : 공유 스키마 패치 YAML 경로
- `--state` : 재개를 위한 배치 상태 파일 경로
- `--failure-policy` : `fail_fast` 또는 `continue_on_error`
- `--accept-data-loss` : 양자화에 필요(손실이 있는 변경)
- `--retry-failed` : 재개할 때 이전에 실패한 인덱스를 재시도

## 문제 해결

### 마이그레이션 차단됨: "unsupported change"

플래너가 데이터 변환이 필요한 변경을 감지했습니다. 자세한 내용은 계획의 `diff_classification.blocked_reasons`를 확인하세요.

### 적용 실패: "source schema mismatch"

계획을 생성한 후 라이브 인덱스 스키마가 변경되었습니다. `rvl migrate plan`을 다시 실행하여 새 계획을 만드세요.

### 적용 실패: "timeout waiting for index ready"

인덱스를 재구축하는 데 예상보다 오래 걸리고 있습니다. 큰 데이터 집합에서 이런 일이 발생할 수 있습니다. Redis 로그를 확인하고 타임아웃을 늘리거나 트래픽이 적은 시간대에 실행하는 것을 고려하세요.

### 검증 실패: "document count mismatch"

계획과 적용 사이에 문서가 추가되거나 제거되었습니다. 애플리케이션이 활발하게 쓰고 있다면 예상되는 일입니다. 문서 수가 안정적인 더 조용한 시간대에 `plan`과 `apply`를 다시 실행하거나, 불일치가 정상적인 애플리케이션 트래픽 때문인지 확인하세요.

### 양자화된 문서가 다른 인덱스에서 사라짐

이 토폴로지는 지원되지 않습니다. 해시 벡터 양자화는 Redis 문서 키의
벡터 바이트를 다시 씁니다. 다른 라이브 RediSearch 인덱스도 해당 키를
포함하고 여전히 이전 벡터 데이터 타입을 기대한다면, Redis는 다른
인덱스에서 그 문서를 제거하거나 인덱싱 실패를 보고할 수 있습니다.

마이그레이션 백업에서 벡터 바이트를 롤백한 다음 영향을 받는 인덱스
스키마를 다시 생성하여 복구하세요. 변경을 안전하게 수행하려면 새 물리적
키나 새 벡터 필드를 기록하고, 트래픽을 전환하기 전에 영향을 받는 모든
인덱스를 조율하는 애플리케이션 수준 마이그레이션을 사용하세요.

### batch-plan 실패: "overlapping indexes detected"

`batch-plan`은 적용 가능한 인덱스 두 개 이상이 키 접두사를 공유하면
(`FT.CREATE PREFIX` 의미론에 맞춰, 한 접두사가 다른 접두사의 리터럴 문자열
접두사인 경우) 계획 작성을 거부합니다. 이러한 배치를 실행하면 공유된 키가
이중으로 양자화되어 벡터 데이터가 손상됩니다. 오류는 `Conflicts:` 절에
충돌하는 각 인덱스 쌍을 나열합니다.

```default
Error: Refusing to create batch plan: overlapping indexes detected.

Multiple indexes in the batch share Redis key prefixes. Running a
batch migration over overlapping indexes can mutate the same keys
more than once (e.g., double-quantization of vectors), corrupting
the underlying data.

Conflicts:
  - products_main <-> products_premium: 'product:' <-> 'product:premium:'

Resolve by migrating overlapping indexes one at a time, or by
narrowing the batch to a set of indexes with disjoint prefixes.
```

선택한 인덱스를 접두사가 겹치지 않는 그룹으로 나누고(예를 들어
`prod_*`와 `staging_*`를 분리) 그룹마다 `batch-plan`을 한 번씩 실행하세요.
다른 이유로 건너뛰는 인덱스(예: 필드가 누락되어 `applicable: false`인
경우)는 이 확인에 포함되지 않습니다.

### 실패한 마이그레이션에서 복구하는 방법

`apply`가 마이그레이션 도중에 실패한 경우:

1. **인덱스가 존재하는지 확인합니다:** `rvl index info --index myindex`
2. **인덱스가 존재하지만 잘못된 경우:** 같은 계획으로 `apply`를 다시 실행합니다
3. **인덱스가 삭제된 경우:** 계획의 `merged_target_schema`에서 다시 생성합니다

`drop_recreate`는 기반 문서를 절대 삭제하지 않습니다.

## 백업, 재개, 롤백

### 백업의 동작 방식

모든 마이그레이션에 `--backup-dir` / `backup_dir`이 필요합니다. 생략하거나
비어 있으면 마이그레이션이 시작되기 전에 실행기가 `ValueError`를 발생시킵니다.
마이그레이션 보고서에는 해석된 백업 디렉터리와 백업 파일 접두사가
포함됩니다. 배치 체크포인트 상태도 실행에 사용한 백업 디렉터리를 저장하며,
재개할 때 같은 체크포인트에 다른 디렉터리를 사용하는 것을 거부합니다.

해시 벡터 데이터 타입 변경의 경우 마이그레이션 실행기는 **원본 벡터 바이트**를
변경하기 전에 디스크에 저장합니다. 이를 통해 두 가지 주요 기능을 사용할 수 있습니다.

1. **충돌에 안전한 재개**: 마이그레이션 도중 프로세스가 종료되면, 같은
    `--backup-dir`로 같은 명령을 다시 실행할 때 부분 진행 상황을 자동으로
    감지하고 마지막으로 완료된 배치부터 재개합니다.
2. **수동 롤백**: 백업 파일에는 원본(양자화 전) 벡터 값이 들어 있으며,
    이를 복원하여 마이그레이션을 되돌릴 수 있습니다.

인덱스 전용 마이그레이션과 JSON 데이터 타입 변경의 경우에도 디렉터리를
검증하고 기록하지만 `.header`나 `.data` 벡터 백업 파일은 기록하지
않습니다.

백업 파일은 다음 레이아웃으로 지정한 디렉터리에 기록됩니다.

```default
<backup-dir>/
  migration_backup_<index_name>.header   # JSON: phase, progress counters, field metadata
  migration_backup_<index_name>.data     # Binary: length-prefixed batches of original vectors
  migration_backup_<index_name>.manifest # JSON: multi-worker shard resume metadata, when workers > 1
```

**디스크 사용량:** 대략 `num_docs × dims × bytes_per_element`입니다.
예를 들어 768차원 float32 벡터가 있는 문서 100만 개는 약 2.9 GB입니다.

백업 파일은 마이그레이션이 성공한 후에도 **항상 디스크에 보존되므로**
마이그레이션 후 감사와 롤백에 계속 사용할 수 있습니다. 복구 경로가 더 이상
필요하지 않으면 백업 디렉터리에서 파일을 직접
삭제하세요.

### 충돌에 안전한 재개

마이그레이션이 중단되면(충돌, 네트워크 오류, Ctrl+C) 정확히 같은 명령을
다시 실행하기만 하면 됩니다.

```bash
# Original command that was interrupted
rvl migrate apply --plan plan.yaml --url redis://localhost:6379 \
  --backup-dir /tmp/backups --workers 4

# Just re-run it. Progress is resumed automatically
rvl migrate apply --plan plan.yaml --url redis://localhost:6379 \
  --backup-dir /tmp/backups --workers 4
```

실행기는 기존 백업 헤더를 감지하고, 완료된 배치 수를 읽고, 완료되지 않은
다음 배치부터 재개합니다. 데이터가 중복되거나 손실되지 않습니다. 롤백 후
보존된 완료 백업이 발견되면, 라이브 인덱스가 이미 대상 스키마와 일치하지
않는 한 실행기는 마이그레이션을 건너뛰지 않습니다. 완료된 백업을 오래된
것으로 취급하고 새 백업을 시작합니다.

!!! note "참고"

    **단일 워커와 다중 워커의 재개:** 단일 워커 모드에서는 인덱스를 삭제하기
    *전에* 전체 백업을 기록하므로, 어느 시점에 충돌하더라도 디스크에 완전한
    백업이 남습니다. 다중 워커 모드에서는 덤프와 양자화가 융합됩니다(인덱스를
    삭제한 *후에* 각 워커가 한 번에 자신의 샤드를 읽고, 백업하고, 변환함).
    이 융합된 단계에서 충돌하면 부분 백업 샤드가 남을 수 있습니다. 다시
    실행하면 부분 상태를 감지하고 그로부터 재개합니다. `--async`
    (`AsyncMigrationExecutor`)를 사용하면 처음 실패한 워커가 다른 워커를
    취소합니다. 동기 실행기는 다른 워커가 샤드를 끝내도록 둡니다. 어느 쪽이든
    마이그레이션이 실패를 보고할 때 아직 기록 중인 샤드는 없습니다.

### 롤백

양자화 마이그레이션을 되돌리고 원본 벡터를 복원해야 한다면
`rollback` 명령을 사용합니다.

```bash
rvl migrate rollback --backup-dir /tmp/backups --url redis://localhost:6379
```

이 명령은 백업 파일에서 모든 배치를 읽고 원본(양자화 전) 벡터 바이트를
파이프라인 HSET으로 Redis에 다시 씁니다. 롤백이 완료된 후에는 다음과 같습니다.

- 벡터 데이터가 원래 데이터 타입으로 복원됩니다
- 마이그레이션 중에 인덱스가 변경되었다면 **원래 인덱스 스키마를 직접
    다시 생성**해야 합니다(rollback 명령은 인덱스 정의가 아니라 데이터만
    복원함)

```bash
# After rollback, recreate the original index if needed:
rvl index create --schema original_schema.yaml --url redis://localhost:6379
```

!!! note "참고"

    롤백하려면 백업 디렉터리에 원본 백업 파일이 아직 있어야 합니다. 백업은
    마이그레이션 후 자동으로 보존됩니다. 롤백이 더 이상 필요하지 않다고
    확신할 때까지 디렉터리를 삭제하지 마세요.

### 롤백용 Python API

```python
from redisvl.migration.backup import VectorBackup
import redis

r = redis.from_url("redis://localhost:6379")
backup = VectorBackup.load("/tmp/backups/migration_backup_myindex")

for keys, originals in backup.iter_batches():
    pipe = r.pipeline(transaction=False)
    for key in keys:
        if key in originals:
            for field_name, original_bytes in originals[key].items():
                pipe.hset(key, field_name, original_bytes)
    pipe.execute()

print("Rollback complete")
```

## Python API

프로그래밍 방식의 마이그레이션에는 마이그레이션 클래스를 직접 사용합니다.

### 동기 API

```python
from redisvl.migration import MigrationPlanner, MigrationExecutor

planner = MigrationPlanner()
plan = planner.create_plan(
    "myindex",
    redis_url="redis://localhost:6379",
    schema_patch_path="schema_patch.yaml",
)

executor = MigrationExecutor()
report = executor.apply(
    plan,
    redis_url="redis://localhost:6379",
    backup_dir="/tmp/migration_backups",
)
print(f"Migration result: {report.result}")
```

백업과 다중 워커 양자화를 사용하는 경우:

```python
report = executor.apply(
    plan,
    redis_url="redis://localhost:6379",
    backup_dir="/tmp/migration_backups",   # enables crash-safe resume
    batch_size=500,                        # keys per pipeline batch
    num_workers=4,                         # parallel quantization workers
)
print(f"Quantized in {report.timings.quantize_duration_seconds}s")
```

### 비동기 API

```python
import asyncio
from redisvl.migration import AsyncMigrationPlanner, AsyncMigrationExecutor

async def migrate():
    planner = AsyncMigrationPlanner()
    plan = await planner.create_plan(
        "myindex",
        redis_url="redis://localhost:6379",
        schema_patch_path="schema_patch.yaml",
    )

    executor = AsyncMigrationExecutor()
    report = await executor.apply(
        plan,
        redis_url="redis://localhost:6379",
        backup_dir="/tmp/migration_backups",
        num_workers=4,
    )
    print(f"Migration result: {report.result}")

asyncio.run(migrate())
```

## 배치 마이그레이션

여러 인덱스에 같은 스키마 변경을 적용해야 할 때는 배치 마이그레이션을 사용합니다. 다음과 같은 경우에 흔합니다.

- 모든 인덱스를 float32 → float16으로 양자화
- 인덱스 전반의 벡터 알고리즘 표준화
- 유지 관리 기간 중의 조율된 마이그레이션

### 빠른 시작: 배치 마이그레이션

```bash
# 1. Create a shared patch (applies to any index with an 'embedding' field)
cat > quantize_patch.yaml << 'EOF'
version: 1
changes:
  update_fields:
    - name: embedding
      attrs:
        datatype: float16
EOF

# 2. Create a batch plan for all indexes matching a pattern
rvl migrate batch-plan \
  --pattern "*_idx" \
  --schema-patch quantize_patch.yaml \
  --plan-out batch_plan.yaml \
  --url redis://localhost:6379

# 3. Apply the batch plan
rvl migrate batch-apply \
  --plan batch_plan.yaml \
  --backup-dir ./migration_backups \
  --accept-data-loss \
  --url redis://localhost:6379

# 4. Check status
rvl migrate batch-status --state batch_state.yaml
```

### 배치 계획 옵션

**패턴으로 인덱스 선택:**

```bash
rvl migrate batch-plan \
  --pattern "*_idx" \
  --schema-patch quantize_patch.yaml \
  --plan-out batch_plan.yaml \
  --url redis://localhost:6379
```

**명시적 목록으로 인덱스 선택:**

```bash
rvl migrate batch-plan \
  --indexes "products_idx,users_idx,orders_idx" \
  --schema-patch quantize_patch.yaml \
  --plan-out batch_plan.yaml \
  --url redis://localhost:6379
```

**파일에서 인덱스 선택(인덱스가 100개 이상인 경우):**

```bash
# Create index list file
echo -e "products_idx\nusers_idx\norders_idx" > indexes.txt

rvl migrate batch-plan \
  --indexes-file indexes.txt \
  --schema-patch quantize_patch.yaml \
  --plan-out batch_plan.yaml \
  --url redis://localhost:6379
```

### 배치 계획 검토

생성된 `batch_plan.yaml`은 어떤 인덱스를 마이그레이션할지 보여 줍니다.

```yaml
version: 1
batch_id: "batch_20260320_100000"
mode: drop_recreate
failure_policy: fail_fast
requires_quantization: true

shared_patch:
  version: 1
  changes:
    update_fields:
      - name: embedding
        attrs:
          datatype: float16

indexes:
  - name: products_idx
    applicable: true
    skip_reason: null
  - name: users_idx
    applicable: true
    skip_reason: null
  - name: legacy_idx
    applicable: false
    skip_reason: "Field 'embedding' not found"

created_at: "2026-03-20T10:00:00Z"
```

**주요 필드:**

- `applicable: true`는 패치가 이 인덱스에 적용됨을 의미합니다
- `skip_reason`은 인덱스를 건너뛰는 이유를 설명합니다

**중첩 확인.** `batch-plan`은 적용 가능한 두 인덱스의 키 접두사가 겹치면
계획 작성을 거부합니다. 즉 `FT.CREATE PREFIX` 의미론에 맞춰, 한 접두사가 다른
접두사의 리터럴 문자열 접두사인 경우입니다. 하나의 배치에서 겹치는 인덱스를
마이그레이션하면 벡터 데이터가 손상될 수 있습니다. 첫 번째 이후의 모든
인덱스가 이전 인덱스에서 이미 양자화한 바이트를 읽기 때문입니다. 인덱스를
접두사가 겹치지 않는 그룹으로 나누고 그룹마다 배치 계획을 만드세요. 정확한
오류 메시지는 아래의 문제 해결 항목을
참고하세요.

### 배치 계획 적용하기

```bash
# Apply with fail-fast (default: stop on first error)
rvl migrate batch-apply \
  --plan batch_plan.yaml \
  --backup-dir ./migration_backups \
  --accept-data-loss \
  --url redis://localhost:6379

# Apply with continue-on-error (set at batch-plan time)
# Note: failure_policy is set during batch-plan, not batch-apply
rvl migrate batch-plan \
  --pattern "*_idx" \
  --schema-patch quantize_patch.yaml \
  --failure-policy continue_on_error \
  --plan-out batch_plan.yaml \
  --url redis://localhost:6379

rvl migrate batch-apply \
  --plan batch_plan.yaml \
  --backup-dir ./migration_backups \
  --accept-data-loss \
  --url redis://localhost:6379
```

**batch-apply의 플래그:**

- `--accept-data-loss` : 벡터를 양자화할 때 필요(float32 → float16은 손실이 있음)
- `--backup-dir` : 인덱스별 백업 메타데이터와, 해시 벡터 바이트를 변경할 때의 벡터 백업 파일을 위한 필수 디렉터리
- `--state` : 배치 상태 파일 경로(기본값: `batch_state.yaml`)
- `--report-dir` : 인덱스별 보고서 디렉터리(기본값: `./reports/`)

**참고:** `--failure-policy`는 `batch-apply`가 아니라 `batch-plan` 중에 설정합니다. 정책은 배치 계획 파일에 저장됩니다.

### 실패 후 재개

배치 마이그레이션은 상태 파일에서 진행 상황을 자동으로 추적합니다. 중단된 경우 다음과 같이 합니다.

```bash
# Resume from where it left off
rvl migrate batch-resume \
  --state batch_state.yaml \
  --accept-data-loss \
  --url redis://localhost:6379

# Retry previously failed indexes
rvl migrate batch-resume \
  --state batch_state.yaml \
  --retry-failed \
  --accept-data-loss \
  --url redis://localhost:6379
```

`batch-resume`은 `--backup-dir`을 명시적으로 전달하지 않으면
`batch_state.yaml`에 저장된 `backup_dir`을 사용합니다. 같은 체크포인트에 다른
디렉터리를 전달하면 재개가 거부됩니다.

**참고:** 배치 계획에 양자화가 포함되어 있으면(예: `float32` → `float16`) `batch-apply`와 마찬가지로 `batch-resume`에 `--accept-data-loss`를 전달해야 합니다. 배치 계획에 양자화가 포함되어 있지 않으면 `--accept-data-loss`를 생략하세요.

### 배치 상태 확인하기

```bash
rvl migrate batch-status --state batch_state.yaml
```

**출력 예:**

```default
Batch Migration Status
======================
Batch ID: batch_20260320_100000
Started: 2026-03-20T10:00:00Z
Updated: 2026-03-20T10:25:00Z

Completed: 2
  - products_idx: success (10:02:30)
  - users_idx: failed - Redis connection timeout (10:05:45)

In Progress: inventory_idx
Remaining: 1 (analytics_idx)
```

### 배치 보고서

완료되면 `batch_report.yaml`이 생성됩니다.

```yaml
version: 1
batch_id: "batch_20260320_100000"
status: completed  # or partial_failure, failed
summary:
  total_indexes: 3
  successful: 3
  failed: 0
  skipped: 0
  total_duration_seconds: 127.5
indexes:
  - name: products_idx
    status: success
    report_path: ./reports/products_idx_report.yaml
  - name: users_idx
    status: success
    report_path: ./reports/users_idx_report.yaml
  - name: orders_idx
    status: success
    report_path: ./reports/orders_idx_report.yaml
completed_at: "2026-03-20T10:02:07Z"
```

### 배치 마이그레이션용 Python API

```python
from redisvl.migration import BatchMigrationPlanner, BatchMigrationExecutor

# Create batch plan
planner = BatchMigrationPlanner()
batch_plan = planner.create_batch_plan(
    redis_url="redis://localhost:6379",
    pattern="*_idx",
    schema_patch_path="quantize_patch.yaml",
)

# Review applicability
for idx in batch_plan.indexes:
    if idx.applicable:
        print(f"Will migrate: {idx.name}")
    else:
        print(f"Skipping {idx.name}: {idx.skip_reason}")

# Execute batch
executor = BatchMigrationExecutor()
report = executor.apply(
    batch_plan,
    redis_url="redis://localhost:6379",
    state_path="batch_state.yaml",
    report_dir="./reports/",
    backup_dir="/tmp/migration_backups",
    progress_callback=lambda name, pos, total, status: print(f"[{pos}/{total}] {name}: {status}"),
)

print(f"Batch status: {report.status}")
print(f"Successful: {report.summary.successful}/{report.summary.total_indexes}")
```

### 배치 마이그레이션 팁

1. **먼저 단일 인덱스에서 테스트하세요**: 배치에 적용하기 전에 단일 인덱스 마이그레이션을 실행하여 패치가 동작하는지 확인하세요.
2. **큰 배치에는 `continue_on_error`를 사용하세요**: 하나의 실패가 나머지 모든 인덱스를 막지 않게 됩니다.
3. **트래픽이 적은 시간대에 예약하세요**: 각 인덱스에는 마이그레이션 중 다운타임이 있습니다.
4. **건너뛴 인덱스를 검토하세요**: `skip_reason`은 주의가 필요한 스키마 차이를 나타내는 경우가 많습니다.
5. **상태 파일을 보관하세요**: `batch_state.yaml`은 재개에 필수적입니다. 배치가 성공적으로 완료될 때까지 삭제하지 마세요.

## 성능 튜닝

### 배치 크기

`--batch-size` 플래그는 Redis 파이프라인 왕복마다 읽고 쓰는 키 수를
제어합니다. 기본값 500은 균형이 좋습니다. 더 큰 배치(1000 이상)는
왕복을 줄이지만 배치별 메모리와 지연 시간을 늘립니다.

### 백업 디스크 공간

양자화 마이그레이션의 경우 변경하기 전에 원본 벡터를 `--backup-dir`에
저장합니다. 대략적인 크기는 `num_docs × dims × bytes_per_element`입니다.

| 문서 수 |   차원 | 소스 데이터 타입 | 백업 크기 |
|--------|--------|----------------|---------------|
| 100K   |    768 | float32        | ~292 MB       |
| 1M     |    768 | float32        | ~2.9 GB       |
| 1M     |   1536 | float32        | ~5.7 GB       |

### HNSW와 FLAT 인덱스 용량 비교

!!! note "참고"

    **HNSW**에서 **FLAT**으로 마이그레이션할 때 대상 인덱스가 소스보다
    *더 많은* 문서 수를 보고할 수 있습니다. 이는 버그가 아니라 두 알고리즘이
    벡터를 저장하는 방식의 근본적인 차이를 반영합니다.

HNSW는 노드별 이웃 목록이 있는 탐색 가능한 작은 세상 그래프를 유지합니다.
이 그래프 오버헤드는 사용 가능한 메모리에 들어갈 수 있는 벡터 수를 제한합니다.
FLAT은 그래프 오버헤드 없이 벡터를 단순 배열로 저장합니다.

소스 HNSW 인덱스가 메모리 용량에 거의 도달한 상태로 동작하고 있었다면, 일부
문서는 Redis Search의 문서 테이블에 등록되었지만 HNSW 그래프에 완전히
인덱싱되지 않았을 수 있습니다. FLAT으로 마이그레이션한 후에는 FLAT이 벡터당
메모리를 더 적게 필요로 하므로 같은 문서를 완전히 검색할 수 있게
됩니다.

마이그레이션 검증기는 소스와 대상 사이의 총 키 수
(`num_docs + hash_indexing_failures`)를 비교하므로, 일반적인 경우 이
시나리오가 올바르게 처리됩니다.

## 더 알아보기

- [인덱스 마이그레이션](../../concepts/index-migrations.md): 마이그레이션의 동작 방식과 지원되는 변경 사항
