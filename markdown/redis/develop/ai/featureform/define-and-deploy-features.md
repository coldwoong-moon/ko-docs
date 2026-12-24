<!-- 원문: https://redis.io/docs/latest/develop/ai/featureform/define-and-deploy-features/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 피처 정의하고 배포하기

Python 정의 파일을 작성하고 Redis Feature Form 워크스페이스에 적용합니다.

피처 워크플로는 Python [정의 파일](concepts.md#definitions-files-and-ff-apply)로 시작합니다. 이 파일은 [워크스페이스](concepts.md#workspaces)에 필요한 [엔터티, 데이터셋, 변환, 피처, 레이블, 학습 세트, 피처 뷰](concepts.md#resource-types)를 선언합니다. `ff apply`를 실행하여 이 파일을 워크스페이스의 [목표 상태](concepts.md#the-resource-graph)로 제출하세요. Feature Form은 파일을 워크스페이스의 현재 리소스 그래프와 비교하고 차이점만 적용합니다. Feature Form이 변경을 받아들이면 새 그래프 버전을 커밋합니다. 이 모델은 선언적입니다. 파일은 거기에 도달하는 단계가 아니라 최종 상태를 설명합니다. 같은 파일을 다시 적용하면 워크스페이스는 변경되지 않습니다.

## 정의 파일 작성하기

Redis Feature Form은 Python 정의 파일을 목표 리소스 그래프의 소스로 취급합니다. 아래 예제는 Postgres 데이터셋, SQL 롤업 변환, 7일 집계가 있는 피처, Redis 기반 피처 뷰로 이루어진 하나의 완전한 워크플로를 처음부터 끝까지 선언합니다.

```python
import featureform as ff
from datetime import timedelta

postgres = ff.get_postgres("demo_postgres")      # Look up a provider already registered in the workspace

customer = ff.Entity(name="customer")            # Entity: the real-world object features describe

transactions = postgres.dataset(                 # Dataset: registers an existing table with the graph
    name="transactions_raw",
    table="transactions",
    timestamp_column="timestamp",
)

# Transformation: derives a new dataset from existing ones via SQL
@postgres.sql_transformation(name="customer_daily_rollups", inputs=[transactions])
def customer_daily_rollups() -> str:
    return """
        SELECT customer_id,
               date_trunc('day', timestamp) AS event_day,
               SUM(transaction_amount) AS total_amount
        FROM {{transactions_raw}}
        GROUP BY 1, 2
    """

# Feature: an aggregated value served to models at inference time
customer_total_amount_7d = (
    ff.Feature(name="customer_total_amount_7d")
    .from_dataset(customer_daily_rollups, entity="customer",
                  entity_column="customer_id", value="total_amount",
                  timestamp="event_day")
    .aggregate(function=ff.AggregateFunction.SUM, window=timedelta(days=7))
)

customer_risk_view = ff.FeatureView(             # Feature view: groups features behind a serving contract
    name="customer_risk_feature_view",
    entity="customer",
    features=[customer_total_amount_7d],
    inference_store="demo_redis",
)

# Export every resource so ff apply registers them as the desired graph
resources = [
    customer,
    transactions,
    customer_daily_rollups,
    customer_total_amount_7d,
    customer_risk_view,
]
```

### 일반적인 파일 구조

정의 파일은 일반적으로 다음 순서로 리소스를 선언합니다.

1. `import featureform as ff`로 **모듈을 임포트합니다**. 이 모듈은 리소스 빌더와 공급자 헬퍼를 노출합니다.
2. **[엔터티](concepts.md#resource-types)**: `customer`나 `order`와 같이 피처가 설명하는 현실 세계의 객체를 식별합니다. 다른 리소스는 엔터티의 키 열로 조인합니다.
3. **[데이터셋](concepts.md#resource-types)**: 오프라인 저장소에 있는 기존 테이블, 뷰 또는 파일을 가리킵니다. 데이터는 원래 위치에 남아 있습니다.
4. **[변환](concepts.md#resource-types)**: 기존 데이터셋에서 새 데이터셋을 생성하며, SQL 또는 Spark 작업으로 표현됩니다.
5. **[피처](concepts.md#resource-types)와 [레이블](concepts.md#resource-types)**: 추론 시점에 제공되는 값(피처)과 오프라인에서 예측 대상으로 사용되는 값(레이블)으로, 엔터티를 키로 합니다.
6. **[학습 세트](concepts.md#resource-types)와 [피처 뷰](concepts.md#feature-views-and-serving)**: 엔터티 키로 피처를 레이블과 조인하고(학습 세트), 온라인 제공을 위해 피처를 노출합니다(피처 뷰).
7. 위의 모든 리소스를 나열하는 **`resources = [...]` 리스트를 내보냅니다**. 로더가 이를 사용하는 방법은 [정의 파일과 `ff apply`](concepts.md#definitions-files-and-ff-apply)를 참고하세요.

!!! note "참고"

    파일이 `resources = [...]`를 내보내지 않으면 `ff apply`는 자동 등록 레지스트리로 대체합니다. 온보딩 중에는 명시적인 리스트를 사용하는 것이 좋습니다. 이해하기 더 쉽고 [빠른 시작](quickstart.md)에서도 이 방식을 사용합니다.

### 파일이 참조해야 하는 것

- `demo_postgres`와 `demo_redis`와 같은 등록된 [공급자 이름](https://redis.io/docs/latest/develop/ai/featureform/register-providers/). 공급자는 참조되기 전에 워크스페이스에 이미 존재해야 합니다.
- `env:PG_PASSWORD`와 같은 [비밀 참조](concepts.md#secrets-and-secret-references). 워크스페이스에 등록된 [비밀 공급자](https://redis.io/docs/latest/develop/ai/featureform/register-providers/#configure-secret-providers)가 런타임에 해석합니다.
- 다시 적용하는 주기 전반에 걸쳐 의미가 통하는 안정적인 리소스 이름. 그래프가 이름으로 파일을 현재 상태와 비교하기 때문입니다.

### 파일이 하지 말아야 하는 것

- 공급자 등록을 대체하지 마세요.
- 워크스페이스가 공급자를 등록하기 전에 공급자가 존재한다고 가정하지 마세요.
- 정의 진입점에 인프라 프로비저닝을 섞지 마세요.

## 정의 파일 적용하기

`ff apply`는 `--file`로 전달한 파일을 읽고 그 리소스를 워크스페이스에 제출합니다. `--file`에는 Python 파일, 패키지의 `__init__.py`, 또는 이를 포함하는 패키지 디렉터리를 지정할 수 있습니다.

`ff workspace list`로 워크스페이스 ID를 가져오세요. 전체 워크스페이스 수명 주기는 [워크스페이스 관리하기](manage-workspace.md)를 참고하세요.

### `--plan`으로 미리 보기

변경 사항을 적용하지 않고 미리 보려면 다음과 같이 합니다.

```bash
ff apply \
  --workspace <workspace-id> \
  --file examples/featureform/docs/resources.py \
  --plan
```

큰 변경을 하기 전이나, 파일이 워크스페이스의 전체 목표 상태에 비해 불완전할 수 있을 때마다 이를 사용하세요.

### 표준 적용

파일을 적용하고 완료될 때까지 기다립니다.

```bash
ff apply \
  --workspace <workspace-id> \
  --file examples/featureform/docs/resources.py \
  --wait \
  --wait-for finished
```

`--wait`가 없으면 `ff apply`는 서버가 요청을 받아들이는 즉시 반환하고 작업을 비동기적으로 실행합니다. `--wait`는 작업이 목표 상태에 도달할 때까지 블록합니다. `--wait-for finished`는 최종 성공을 기다리고, `--wait-for running`은 작업이 활발히 실행되는 즉시 반환합니다.

`--wait`를 생략하면 응답에 작업 ID가 포함됩니다. 다음 명령으로 작업의 상태와 태스크별 진행 상황을 확인하세요.

```bash
ff scheduler job get <job-id>
```

### 적용 모드

- **기본 적용**은 워크스페이스의 현재 리소스 그래프를 파일로 교체합니다.
- **`--merge`**는 생략된 리소스를 삭제로 취급하지 않고 부분 정의 파일을 적용합니다.
- **`--update`**는 그래프 정의가 변경되지 않았더라도 지원되는 리소스의 일반 업데이트 또는 증분 경로를 다시 실행하는, 스케줄러 기반의 고급 모드입니다.
- **`--full-rematerialize`**는 지원되는 구체화된 리소스에 전체 새로 고침 동작을 강제하는, 스케줄러 기반의 고급 모드입니다.

`--merge`, `--update`, `--full-rematerialize`는 한 번에 하나만 사용하세요. `--update`와 `--full-rematerialize`의 지원 여부는 리소스 계열에 따라 다릅니다. 먼저 `--plan`을 실행하여 계획된 작업을 검사하고, 결과를 보려면 `--wait`와 함께 사용하세요.

## 적용 확인하기

적용이 완료되면 다음 명령으로 변경 사항을 확인하세요.

```bash
ff graph workspace stats --workspace <workspace-id>
ff graph feature list --workspace <workspace-id>
ff catalog list --workspace <workspace-id>
```

그래프 명령은 Feature Form이 인식하는 리소스를 보여 주고, `ff catalog`는 구체화된 각 리소스가 물리적으로 어디에 저장되었는지 보여 줍니다. 더 많은 검사 옵션은 [데이터 쿼리하기](query-data.md)를 참고하세요.

## 적용이 실패하는 경우

일반적인 원인은 다음과 같습니다.

- **공급자가 등록되지 않음.** 리소스가 워크스페이스가 알지 못하는 공급자 이름을 참조합니다. `ff provider list --workspace <workspace-id>`로 확인하고 [공급자 등록하기](https://redis.io/docs/latest/develop/ai/featureform/register-providers/)에 따라 누락된 공급자를 등록하세요.
- **비밀 정보를 해석할 수 없음.** 공급자 구성이 `env:PG_PASSWORD`와 같은 참조를 사용하지만 Feature Form 서버의 환경이 해당 변수를 노출하지 않습니다. `ff secret-provider get env --workspace <workspace-id>`로 비밀 공급자를 확인하세요.
- **적용할 리소스가 없음.** 진입점이 리소스를 생성하지 않았습니다. 파일이 `resources = [...]` 리스트를 내보내는지, 또는 자동 등록이 선언한 리소스를 찾는지 확인하세요.
- **유효성 검사 오류.** CLI는 실패한 특정 리소스와 필드를 출력합니다. 파일을 수정하고 `--plan`으로 다시 실행하세요.

더 자세한 내용을 보려면 `--verbose`로 다시 실행하여 stderr에 대한 디버그 로깅을 활성화하세요. 하지만 대부분의 실패에서는 적용 작업 자체가 디버그 로그보다 더 명확한 오류를 보여 줍니다. `--verbose`를 사용하기 전에 `--wait`가 끝나기를 기다리거나 `ff scheduler job get <job-id>`를 실행하세요.
