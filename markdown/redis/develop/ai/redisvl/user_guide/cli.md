<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/cli/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# RedisVL CLI

RedisVL은 Redis 검색 인덱스를 만들고, 살펴보고, 나열하고, 마이그레이션하고, 삭제하고, 인덱스 통계를 살펴보고, RedisVL MCP 서버를 실행하는 전용 CLI를 갖춘 Python 라이브러리입니다.

이 노트북에서는 Redis Vector Library CLI(``rvl``)를 사용하는 방법을 안내합니다.

이 노트북을 실행하기 전에 다음을 확인하세요.

1. ``redisvl``을 설치하고 이 노트북에서 해당 환경을 활성화합니다.
2. Redis Search가 활성화된 실행 중인 Redis 인스턴스를 준비합니다

전체 명령 구문과 옵션은 CLI 레퍼런스를 참고하세요.

```python
# First, see if the rvl tool is installed
!rvl version
```

## 명령

아래 표는 현재 CLI 트리를 설명합니다. 자세한 플래그 도움말과 예제는 ``rvl index --help``와 ``rvl stats --help``를 사용하여 확인하세요.

| 명령 | 목적 |
|---------|---------|
| `rvl version` | 설치된 RedisVL 버전 표시 |
| `rvl index create` | 스키마 YAML 파일로 새 Redis 검색 인덱스 만들기 |
| `rvl index info` | 인덱스의 스키마와 저장소 세부 정보 표시 |
| `rvl index listall` | 대상 Redis 배포에서 사용할 수 있는 Redis 검색 인덱스 나열 |
| `rvl index delete` | 인덱싱된 데이터를 Redis에 남겨 두고 인덱스 삭제 |
| `rvl index destroy` | 인덱스를 삭제하고 인덱싱된 데이터도 제거 |
| `rvl stats` | 기존 Redis 검색 인덱스의 통계 표시 |
| `rvl mcp` | RedisVL MCP 서버 실행 |
| `rvl migrate wizard` | 대화형으로 마이그레이션 계획과 스키마 패치 만들기(실험적) |
| `rvl migrate plan` | 패치 또는 대상 스키마로 `migration_plan.yaml` 생성(실험적) |
| `rvl migrate apply` | 검토한 `drop_recreate` 마이그레이션 실행(실험적) |
| `rvl migrate validate` | 완료된 마이그레이션을 검증하고 보고서 아티팩트 내보내기(실험적) |
| `rvl migrate rollback` | 마이그레이션 백업에서 원본 벡터 바이트 복원(실험적) |
| `rvl migrate batch-plan` | 여러 인덱스에 대한 배치 계획 생성(실험적) |
| `rvl migrate batch-apply` | 체크포인트 상태를 사용하여 배치 마이그레이션 실행(실험적) |
| `rvl migrate batch-resume` | 중단된 배치 마이그레이션 재개(실험적) |
| `rvl migrate batch-status` | 배치 마이그레이션 체크포인트 상태 살펴보기(실험적) |

데이터 플레인 명령에서 ``-i`` 또는 ``--index``는 기존 Redis 인덱스 이름을 대상으로 하고, ``-s`` 또는 ``--schema``는 스키마 YAML 파일을 가리킵니다. ``--url``, ``--host``, ``--port`` 같은 공유 Redis 연결 옵션은 ``rvl index``와 ``rvl stats``에 적용됩니다.

## 인덱스

``rvl index`` 명령은 인덱스 관리 워크플로를 묶습니다. ``rvl index --help``를 사용하면 문서화된 하위 명령인 ``create``, ``info``, ``listall``, ``delete``, ``destroy``를 볼 수 있습니다. Python으로 작업하든 다른 언어로 작업하든 이 CLI는 인덱스를 관리하고 살펴보는 데 유용할 수 있습니다.

먼저 다음과 같은 yaml 스키마로 인덱스를 만듭니다.

```python
%%writefile schema.yaml

version: '0.1.0'

index:
    name: vectorizers
    prefix: doc
    storage_type: hash

fields:
    - name: sentence
      type: text
    - name: embedding
      type: vector
      attrs:
        dims: 768
        algorithm: flat
        distance_metric: cosine
```

```
Overwriting schema.yaml
```

```python
# Create an index from a yaml schema
!rvl index create -s schema.yaml
```

```
Index created successfully
```

```python
# list the indices that are available
!rvl index listall
```

```
Indices:
1. vectorizers
```

```python
# inspect the index fields
!rvl index info -i vectorizers
```

```
Index Information:
╭───────────────┬───────────────┬───────────────┬───────────────┬───────────────╮
│ Index Name    │ Storage Type  │ Prefixes      │ Index Options │ Indexing      │
├───────────────┼───────────────┼───────────────┼───────────────┼───────────────┤
| vectorizers   | HASH          | ['doc']       | []            | 0             |
╰───────────────┴───────────────┴───────────────┴───────────────┴───────────────╯
Index Fields:
╭─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────╮
│ Name            │ Attribute       │ Type            │ Field Option    │ Option Value    │ Field Option    │ Option Value    │ Field Option    │ Option Value    │ Field Option    │ Option Value    │
├─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┤
│ sentence        │ sentence        │ TEXT            │ WEIGHT          │ 1               │                 │                 │                 │                 │                 │                 │
│ embedding       │ embedding       │ VECTOR          │ algorithm       │ FLAT            │ data_type       │ FLOAT32         │ dim             │ 768             │ distance_metric │ COSINE          │
╰─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────╯
```

```python
# delete an index without deleting the data within it
!rvl index delete -i vectorizers
```

```
Index deleted successfully
```

```python
# see the indices that still exist
!rvl index listall
```

```
Indices:
```

## 통계

``rvl stats`` 명령은 인덱스에 대한 기본 정보를 반환합니다. ``-i`` 또는 ``--index``를 사용하여 기존 Redis 인덱스 이름을 대상으로 하거나, ``-s`` 또는 ``--schema``를 사용하여 스키마로 정의된 인덱스를 대상으로 합니다. ``--url``, ``--host``, ``--port`` 같은 공유 Redis 연결 옵션도 여기에 적용됩니다.

```python
# create a new index with the same schema
# recreating the index will reindex the documents
!rvl index create -s schema.yaml
```

```
Index created successfully
```

```python
# list the indices that are available
!rvl index listall
```

```
Indices:
1. vectorizers
```

```python
# see all the stats for the index
!rvl stats -i vectorizers
```

```
Statistics:
╭─────────────────────────────┬────────────╮
│ Stat Key                    │ Value      │
├─────────────────────────────┼────────────┤
│ num_docs                    │ 0          │
│ num_terms                   │ 0          │
│ max_doc_id                  │ 0          │
│ num_records                 │ 0          │
│ percent_indexed             │ 1          │
│ hash_indexing_failures      │ 0          │
│ number_of_uses              │ 1          │
│ bytes_per_record_avg        │ nan        │
│ doc_table_size_mb           │ 0.00769805 │
│ inverted_sz_mb              │ 0          │
│ key_table_size_mb           │ 2.28881835 │
│ offset_bits_per_record_avg  │ nan        │
│ offset_vectors_sz_mb        │ 0          │
│ offsets_per_term_avg        │ nan        │
│ records_per_doc_avg         │ nan        │
│ sortable_values_size_mb     │ 0          │
│ total_indexing_time         │ 0          │
│ total_inverted_index_blocks │ 0          │
│ vector_index_sz_mb          │ 0          │
╰─────────────────────────────┴────────────╯
```

## 마이그레이션

``rvl migrate`` 명령은 데이터를 잃지 않고 인덱스 스키마를 변경하는 전체 워크플로를 제공합니다. 일반적인 사용 사례에는 벡터 양자화(float32 → float16), 알고리즘 변경(HNSW → FLAT), 필드 추가/제거가 있습니다.

```bash
# List available indexes
rvl index listall --url redis://localhost:6379

# Build a migration plan interactively
rvl migrate wizard --index myindex --url redis://localhost:6379

# Or generate from a schema patch file
rvl migrate plan --index myindex --schema-patch patch.yaml --url redis://localhost:6379

# Apply with backup and multi-worker quantization
rvl migrate apply --plan migration_plan.yaml --url redis://localhost:6379 \
  --backup-dir /tmp/backups --workers 4 --batch-size 500

# Validate the result
rvl migrate validate --plan migration_plan.yaml --url redis://localhost:6379
```

자세한 사용법, 성능 튜닝, 예제는 [마이그레이션 안내서](how_to_guides/migrate-indexes.md)를 참고하세요.

## 선택적 인수

아래의 선택적 인수로 이러한 명령을 수정할 수 있습니다

| 인수 | 설명 | 기본값 |
|----------------|-------------|---------|
| `-u --url`     | 연결할 전체 Redis URL | `redis://localhost:6379` |
| `--host`       | 연결할 Redis 호스트 | `localhost` |
| `-p --port`    | 연결할 Redis 포트. 정수여야 합니다 | `6379` |
| `--user`       | 필요한 경우 Redis 사용자 이름 | `default` |
| `--ssl`        | ssl이 필요한지 나타내는 불리언 플래그. 설정하면 Redis 기본 url이 `rediss://`로 바뀝니다 | 없음 |
| `-a --password`| 필요한 경우 Redis 비밀번호 | `""` |

### Redis 인스턴스 선택하기

기본적으로 rvl은 먼저 `REDIS_URL` 환경 변수가 정의되어 있는지 확인하고 해당 주소에 연결을 시도합니다. 정의되어 있지 않으면 `--host` 또는 `--port` 인수를 전달하지 않는 한 `localhost:6379`로 폴백합니다

```python
# specify your Redis instance to connect to
!rvl index listall --host localhost --port 6379
```

```python
# NBVAL_SKIP
# Not run in CI: there is no TLS-enabled Redis to connect to, so the client
# blocks on the handshake until the nbval cell timeout expires.
# connect to rediss://jane_doe:password123@localhost:6379
!rvl index listall --user jane_doe -a password123 --ssl
```

```python
!rvl index destroy -i vectorizers
```
