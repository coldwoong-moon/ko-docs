<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/cli/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 명령줄 인터페이스

RedisVL은 벡터 검색 인덱스를 관리하기 위한 `rvl`이라는 명령줄 인터페이스(CLI)를 제공합니다. CLI를 사용하면 Python 코드를 작성하지 않고 터미널에서 직접 인덱스를 만들고, 살펴보고, 삭제할 수 있습니다.

## 설치

`rvl` 명령은 RedisVL을 설치할 때 함께 포함됩니다.

```bash
pip install redisvl
```

다음을 실행하여 설치를 확인합니다.

```bash
rvl version
```

## 연결 구성

CLI는 다음 확인 순서에 따라 Redis에 연결합니다.

1. `REDIS_URL` 환경 변수(설정된 경우)
2. 명시적 연결 플래그(`--host`, `--port`, `--url`)
3. 기본값(`localhost:6379`)

**연결 플래그**

Redis와 상호 작용하는 모든 명령은 다음 선택적 플래그를 받습니다.

| 플래그 | 타입 | 설명 | 기본값 |
|---|---|---|---|
| `-u`, `--url` | 문자열 | 전체 Redis URL(예: `redis://localhost:6379`) | 없음 |
| `--host` | 문자열 | Redis 서버 호스트 이름 | `localhost` |
| `-p`, `--port` | 정수 | Redis 서버 포트 | `6379` |
| `--user` | 문자열 | 인증에 사용할 Redis 사용자 이름 | `default` |
| `-a`, `--password` | 문자열 | 인증에 사용할 Redis 비밀번호 | 비어 있음 |
| `--ssl` | 플래그 | SSL/TLS 암호화 활성화 | 비활성화됨 |

**예제**

환경 변수를 사용하여 연결합니다.

```bash
export REDIS_URL="redis://localhost:6379"
rvl index listall
```

호스트와 포트를 명시하여 연결합니다.

```bash
rvl index listall --host myredis.example.com --port 6380
```

인증과 SSL을 사용하여 연결합니다.

```bash
rvl index listall --user admin --password secret --ssl
```

## 도움말 보기

모든 명령은 사용법 정보를 표시하는 `-h` 및 `--help` 플래그를 지원합니다.

| 플래그 | 설명 |
|---|---|
| `-h`, `--help` | 명령의 사용법 정보 표시 |

**예제**

```bash
# Display top-level help
rvl --help

# Display help for a command group
rvl index --help

# Display help for a specific subcommand
rvl index create --help
```

인수 없이 `rvl`을 실행해도 최상위 도움말 메시지가 표시됩니다.

## 명령

### `rvl version`

설치된 RedisVL 버전을 표시합니다.

**구문**

```bash
rvl version [OPTIONS]
```

**옵션**

| 옵션 | 설명 |
|---|---|
| `-s`, `--short` | 추가 서식 없이 버전 번호만 출력 |

**예제**

```bash
# Full version output
rvl version

# Version number only
rvl version --short
```

### `rvl index`

벡터 검색 인덱스를 관리합니다. 이 명령 그룹은 인덱스를 만들고, 살펴보고, 나열하고, 제거하는 하위 명령을 제공합니다.

**구문**

```bash
rvl index <subcommand> [OPTIONS]
```

**하위 명령**

| 하위 명령 | 설명 |
|---|---|
| `create` | YAML 스키마 파일로 새 인덱스 만들기 |
| `info` | 인덱스의 세부 정보 표시 |
| `listall` | Redis 인스턴스의 기존 인덱스 모두 나열 |
| `delete` | 기반 데이터를 보존하면서 인덱스 제거 |
| `destroy` | 인덱스를 제거하고 연결된 데이터를 모두 삭제 |

#### `rvl index create`

YAML 스키마 정의로 새 벡터 검색 인덱스를 만듭니다.

**구문**

```bash
rvl index create -s <schema_file> [CONNECTION_OPTIONS]
```

**필수 옵션**

| 옵션 | 설명 |
|---|---|
| `-s`, `--schema` | 인덱스 구조를 정의하는 YAML 스키마 파일의 경로 |

**예제**

```bash
rvl index create -s schema.yaml
```

**스키마 파일 형식**

스키마 파일은 다음 구조를 가진 유효한 YAML이어야 합니다.

```yaml
version: '0.1.0'

index:
    name: my_index
    prefix: doc
    storage_type: hash

fields:
    - name: content
      type: text
    - name: embedding
      type: vector
      attrs:
        dims: 768
        algorithm: hnsw
        distance_metric: cosine
```

#### `rvl index info`

필드 정의와 인덱스 옵션을 포함하여 기존 인덱스의 세부 정보를 표시합니다.

**구문**

```bash
rvl index info (-i <index_name> | -s <schema_file>) [OPTIONS]
```

**옵션**

| 옵션 | 설명 |
|---|---|
| `-i`, `--index` | 살펴볼 인덱스의 이름 |
| `-s`, `--schema` | 스키마 파일의 경로(인덱스 이름 지정을 대신함) |

**예제**

```bash
rvl index info -i my_index
```

**출력**

이 명령은 두 개의 표를 표시합니다.

1. 인덱스 이름, 저장소 타입, 키 접두사, 인덱스 옵션, 인덱싱 상태가 들어 있는 **인덱스 정보**(Index Information)
2. 각 필드의 이름, 어트리뷰트, 타입, 추가 필드 옵션을 나열하는 **인덱스 필드**(Index Fields)

#### `rvl index listall`

연결된 Redis 인스턴스의 벡터 검색 인덱스를 모두 나열합니다.

**구문**

```bash
rvl index listall [CONNECTION_OPTIONS]
```

**예제**

```bash
rvl index listall
```

**출력**

모든 인덱스 이름을 번호가 매겨진 목록으로 반환합니다.

```text
Indices:
1. products_index
2. documents_index
3. embeddings_index
```

!!! note "참고"

    `listall`은 `FT._LIST`를 사용하며, Redis는 이 명령에 `@search`뿐 아니라 `@admin` 태그도 붙입니다. `+@search -@admin`처럼 검색 접근 권한을 부여한 다음 `@admin`을 제외하는 ACL은 CLI의 나머지가 작동하더라도 권한 오류와 함께 이 명령을 거부합니다. 인덱스를 자동으로 찾아 주는 마이그레이션 명령도 같은 ACL에 의해 거부됩니다. 해당 명령은 `rvl migrate helper`, `-i/--index`를 지정하지 않은 `rvl migrate wizard`, `rvl migrate batch-plan --pattern`입니다. [RedisVL 설치](../user_guide/installation.md)를 참고하세요.

#### `rvl index delete`

기반 데이터를 보존하면서 Redis에서 인덱스를 제거합니다. 데이터를 잃지 않고 다른 스키마로 인덱스를 다시 빌드하려는 경우에 사용합니다.

**구문**

```bash
rvl index delete (-i <index_name> | -s <schema_file>) [CONNECTION_OPTIONS]
```

**옵션**

| 옵션 | 설명 |
|---|---|
| `-i`, `--index` | 삭제할 인덱스의 이름 |
| `-s`, `--schema` | 스키마 파일의 경로(인덱스 이름 지정을 대신함) |

**예제**

```bash
rvl index delete -i my_index
```

#### `rvl index destroy`

Redis에서 인덱스를 제거하고 연결된 데이터를 모두 영구적으로 삭제합니다. 이 작업은 되돌릴 수 없습니다.

**구문**

```bash
rvl index destroy (-i <index_name> | -s <schema_file>) [CONNECTION_OPTIONS]
```

**옵션**

| 옵션 | 설명 |
|---|---|
| `-i`, `--index` | 제거할 인덱스의 이름 |
| `-s`, `--schema` | 스키마 파일의 경로(인덱스 이름 지정을 대신함) |

**예제**

```bash
rvl index destroy -i my_index
```

!!! warning "경고"

    이 명령은 인덱스와 인덱스 접두사로 저장된 모든 문서를 영구적으로 삭제합니다. 이 명령을 실행하기 전에 백업이 있는지 확인하세요.

### `rvl stats`

문서 수, 메모리 사용량, 인덱싱 성능 지표를 포함하여 기존 인덱스의 통계를 표시합니다.

**구문**

```bash
rvl stats (-i <index_name> | -s <schema_file>) [OPTIONS]
```

**옵션**

| 옵션 | 설명 |
|---|---|
| `-i`, `--index` | 조회할 인덱스의 이름 |
| `-s`, `--schema` | 스키마 파일의 경로(인덱스 이름 지정을 대신함) |

**예제**

```bash
rvl stats -i my_index
```

**통계 참조**

이 명령은 다음 지표를 반환합니다.

| 지표 | 설명 |
|---|---|
| `num_docs` | 인덱싱된 문서의 총수 |
| `num_terms` | 텍스트 필드의 고유 용어 수 |
| `max_doc_id` | 가장 높은 내부 문서 ID |
| `num_records` | 인덱스 레코드의 총수 |
| `percent_indexed` | 완전히 인덱싱된 문서의 비율 |
| `hash_indexing_failures` | 인덱싱에 실패한 문서 수 |
| `number_of_uses` | 인덱스를 쿼리한 횟수 |
| `bytes_per_record_avg` | 인덱스 레코드당 평균 바이트 수 |
| `doc_table_size_mb` | 문서 테이블 크기(메가바이트) |
| `inverted_sz_mb` | 역인덱스 크기(메가바이트) |
| `key_table_size_mb` | 키 테이블 크기(메가바이트) |
| `offset_bits_per_record_avg` | 레코드당 평균 오프셋 비트 수 |
| `offset_vectors_sz_mb` | 오프셋 벡터 크기(메가바이트) |
| `offsets_per_term_avg` | 용어당 평균 오프셋 수 |
| `records_per_doc_avg` | 문서당 평균 레코드 수 |
| `sortable_values_size_mb` | 정렬 가능한 값의 크기(메가바이트) |
| `total_indexing_time` | 인덱싱에 걸린 총 시간(밀리초) |
| `total_inverted_index_blocks` | 역인덱스 블록 수 |
| `vector_index_sz_mb` | 벡터 인덱스 크기(메가바이트) |

### `rvl migrate`

!!! warning "경고"

    인덱스 마이그레이터는 **실험적** 기능입니다. API, CLI 명령, 디스크상의 형식(계획, 체크포인트, 백업)은 향후 릴리스에서 변경될 수 있습니다. 프로덕션 인덱스에 적용하기 전에 마이그레이션 계획을 주의 깊게 검토하세요.

문서를 보존하는 인덱스 마이그레이션을 관리합니다. 이 명령 그룹은 기존 데이터를 보존하는 스키마 마이그레이션을 계획하고, 실행하고, 검증하는 하위 명령을 제공합니다.

**구문**

```bash
rvl migrate <subcommand> [OPTIONS]
```

**하위 명령**

| 하위 명령 | 설명 |
|---|---|
| `helper` | 마이그레이션 안내와 지원되는 기능 표시 |
| `wizard` | 대화형으로 마이그레이션 계획과 스키마 패치 만들기 |
| `plan` | 스키마 패치 또는 대상 스키마로 마이그레이션 계획 생성 |
| `apply` | 검토한 삭제/재생성 마이그레이션 계획 실행 |
| `estimate` | 마이그레이션에 필요한 디스크 공간 추정(시험 실행) |
| `rollback` | 백업 디렉터리에서 원본 벡터 복원 |
| `validate` | 완료된 마이그레이션을 라이브 인덱스와 비교하여 검증 |
| `batch-plan` | 여러 인덱스에 대한 배치 마이그레이션 계획 생성 |
| `batch-apply` | 상태를 추적하면서 배치 마이그레이션 계획 실행 |
| `batch-resume` | 중단된 배치 마이그레이션 재개 |
| `batch-status` | 진행 중이거나 완료된 배치 마이그레이션의 상태 표시 |

#### `rvl migrate plan`

문서를 보존하는 삭제/재생성 마이그레이션의 계획을 생성합니다.

**구문**

```bash
rvl migrate plan --index <name> (--schema-patch <patch.yaml> | --target-schema <schema.yaml>) [OPTIONS]
```

**필수 옵션**

| 옵션 | 설명 |
|---|---|
| `--index`, `-i` | 마이그레이션할 원본 인덱스의 이름 |
| `--schema-patch` | YAML 스키마 패치 파일의 경로(`--target-schema`와 함께 사용할 수 없음) |
| `--target-schema` | 전체 대상 스키마 YAML 파일의 경로(`--schema-patch`와 함께 사용할 수 없음) |

**선택적 옵션**

| 옵션 | 설명 |
|---|---|
| `--plan-out` | 마이그레이션 계획 YAML의 출력 경로(기본값: `migration_plan.yaml`) |

**예제**

```bash
rvl migrate plan -i my_index --schema-patch changes.yaml --plan-out plan.yaml
```

#### `rvl migrate apply`

검토한 삭제/재생성 마이그레이션 계획을 실행합니다. 벡터 양자화가 포함된 대규모 마이그레이션에는 `--async`를 사용하세요.

!!! warning "경고"

    같은 Redis 키가 이전 벡터 데이터 타입을 기대하는 다른 라이브 RediSearch 인덱스에도 인덱싱되어 있으면 해시 벡터 양자화가 지원되지 않습니다. 양자화는 문서 키 자체의 벡터 바이트를 다시 쓰므로, 같은 키를 대상으로 하는 다른 인덱스가 문서를 누락하거나 인덱싱하지 못할 수 있습니다. 여러 인덱스가 문서를 공유하는 경우에는 새 키나 필드를 사용하는 애플리케이션 수준 마이그레이션을 사용하세요.

**구문**

```bash
rvl migrate apply --plan <migration_plan.yaml> --backup-dir <dir> [OPTIONS]
```

**필수 옵션**

| 옵션 | 설명 |
|---|---|
| `--plan` | 마이그레이션 계획 YAML 파일의 경로 |
| `--backup-dir` | 필수 마이그레이션 백업 디렉터리입니다. 해시 벡터 바이트가 변경되면 벡터 백업 파일이 기록됩니다. 인덱스 전용 마이그레이션과 JSON 마이그레이션은 벡터 백업 파일을 쓰지 않고 디렉터리를 검증하고 기록합니다. |

**선택적 옵션**

| 옵션 | 설명 |
|---|---|
| `--async` | 마이그레이션을 비동기로 실행(대규모 양자화 작업에 권장) |
| `--batch-size` | 파이프라인 배치당 키 수(기본값 500) |
| `--workers` | 양자화에 사용할 병렬 워커 수(기본값 1) |
| `--query-check-file` | 마이그레이션 후 쿼리 검사가 들어 있는 YAML 파일의 경로 |

**예제**

```bash
rvl migrate apply --plan plan.yaml --backup-dir /tmp/backups
rvl migrate apply --plan plan.yaml --async --backup-dir /tmp/backups --workers 4
```

#### `rvl migrate wizard`

안내 마법사를 통해 대화형으로 스키마 패치와 마이그레이션 계획을 만듭니다.

**구문**

```bash
rvl migrate wizard [--index <name>] [OPTIONS]
```

**예제**

```bash
rvl migrate wizard -i my_index --plan-out plan.yaml
```

#### `rvl migrate rollback`

보관된 백업 디렉터리에서 원본 벡터 바이트를 복원합니다. 롤백은 데이터만 복원합니다. 인덱스 정의가 변경되었다면 원래 인덱스 스키마를 별도로 다시 만드세요.

**구문**

```bash
rvl migrate rollback --backup-dir <dir> [--index <name>] [OPTIONS]
```

**필수 옵션**

| 옵션 | 설명 |
|---|---|
| `--backup-dir` | 이전 마이그레이션의 벡터 백업 파일이 들어 있는 디렉터리 |

**예제**

```bash
rvl migrate rollback --backup-dir /tmp/backups --index my_index
```

#### `rvl migrate batch-plan`

하나의 공유 스키마 패치를 여러 인덱스에 적용하는 배치 계획을 생성합니다.

**구문**

```bash
rvl migrate batch-plan --schema-patch <patch.yaml> (--pattern <glob> | --indexes <name1,name2> | --indexes-file <file>) [OPTIONS]
```

#### `rvl migrate batch-apply`

배치 마이그레이션 계획을 실행하고 재개에 사용할 체크포인트 상태를 씁니다.

**구문**

```bash
rvl migrate batch-apply --plan <batch_plan.yaml> --backup-dir <dir> [OPTIONS]
```

**필수 옵션**

| 옵션 | 설명 |
|---|---|
| `--plan` | 배치 계획 YAML 파일의 경로 |
| `--backup-dir` | 인덱스별 마이그레이션에 필수인 백업 디렉터리입니다. 체크포인트 상태에 저장되며 해시 벡터 바이트가 변경될 때 벡터 백업 파일에 사용됩니다. |

**예제**

```bash
rvl migrate batch-apply --plan batch_plan.yaml --backup-dir /tmp/backups
```

#### `rvl migrate batch-resume`

중단된 배치 마이그레이션을 체크포인트 상태에서 재개합니다.

**구문**

```bash
rvl migrate batch-resume --state <batch_state.yaml> [--plan <batch_plan.yaml>] [--retry-failed] [--backup-dir <dir>]
```

`--backup-dir`을 생략하면 재개할 때 `batch_state.yaml`에 저장된 백업 디렉터리를 사용합니다. 같은 체크포인트에 다른 백업 디렉터리를 전달하면 거부됩니다.

#### `rvl migrate batch-status`

진행 중이거나 완료된 배치 마이그레이션의 상태를 표시합니다.

**구문**

```bash
rvl migrate batch-status --state <batch_state.yaml>
```

## 종료 코드

CLI는 다음 종료 코드를 반환합니다.

| 코드 | 설명 |
|---|---|
| `0` | 명령이 성공적으로 완료됨 |
| `1` | 필수 인수가 없거나 입력이 유효하지 않아 명령이 실패함 |

## 관련 자료

- 튜토리얼 형식의 단계별 안내는 [RedisVL CLI](../user_guide/cli.md)
- YAML 스키마 형식의 세부 정보는 [스키마](schema.md)
- Python `SearchIndex` API는 [검색 인덱스 클래스](searchindex.md)
