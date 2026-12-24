<!-- 원문: https://redis.io/docs/latest/develop/ai/featureform/concepts/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Feature Form 개념

Redis Feature Form의 바탕이 되는 워크스페이스, 리소스 그래프, 공급자, 비밀 정보, 제공 모델을 알아봅니다.

Redis Feature Form은 피처 플랫폼입니다. 기존 시스템의 원시 데이터를 모델이 추론 시점에 읽는 값으로 바꿉니다. 이 페이지에서는 해당 워크플로의 바탕이 되는 핵심 개념을 소개합니다.

## 각 부분이 맞물리는 방식

Feature Form 배포는 하나 이상의 [워크스페이스](#workspaces)를 실행합니다. 각 워크스페이스는 어떤 피처가 존재해야 하는지, 입력이 어디에 있는지, 어떻게 제공되는지를 설명하는 버전 관리된 [리소스 그래프](#the-resource-graph)를 소유합니다. 이 그래프를 Python [정의 파일](#definitions-files-and-ff-apply)로 작성하고 `ff apply`로 적용합니다. `ff` 명령줄 도구는 워크스페이스, 공급자, RBAC, 제공 작업도 처리합니다.

그래프 자체는 데이터이며, 자격 증명이나 연결이 아닙니다. [공급자](#providers)는 워크스페이스를 외부 시스템(Postgres, Redis, S3, Spark, Iceberg 카탈로그)에 연결하고, [비밀 참조](#secrets-and-secret-references)는 자격 증명을 보관하는 백엔드를 가리킵니다. 이 사슬의 끝에서 [피처 뷰](#feature-views-and-serving)는 스택의 나머지 부분이 온라인으로 피처를 제공하기 위해 읽는 단일 리소스입니다.

## 워크스페이스

워크스페이스는 Feature Form의 독립적인 환경입니다. 각 워크스페이스는 자체 리소스 그래프, 공급자, 비밀 참조, 제공 메타데이터를 소유합니다. 워크스페이스 간에는 아무것도 공유되지 않습니다.

워크스페이스를 사용하여 dev, staging, prod와 같은 환경을 분리하거나, 공유 배포에서 독립적인 팀에 각자의 영역을 제공하세요. 개념적으로 워크스페이스는 멀티테넌트 Feature Form 배포의 단일 테넌트입니다. 기본 서버를 공유하더라도 공급자, 비밀 참조, RBAC 바인딩, 그래프 상태는 모두 워크스페이스별로 범위가 지정됩니다. 각 워크스페이스가 자체 리소스를 추적하므로, 두 워크스페이스가 같은 외부 Postgres 데이터베이스에 연결하더라도 완전히 격리된 상태를 유지할 수 있습니다.

또한 모든 워크스페이스에는 변경 사항을 성공적으로 적용할 때마다 증가하는 `last_applied_version` 카운터가 있습니다. 읽기 명령은 항상 커밋된 최신 버전을 반환합니다.

워크스페이스를 만들고, 검사하고, 업데이트하고, 삭제하려면 [워크스페이스 관리하기](manage-workspace.md)를 참고하세요.

## 리소스 그래프

리소스 그래프는 워크스페이스가 어떤 모습이어야 하는지 설명합니다. 모든 피처, 레이블, 변환, 데이터셋, 피처 뷰는 이 그래프에 있으며 서로를 이름으로 참조합니다.

두 가지 속성이 그래프를 다루는 방식을 결정합니다.

- 그래프는 전체로서 버전이 관리됩니다. 성공적인 변경마다 전체 그래프의 새 버전이 만들어집니다. 변경에 포함된 모든 리소스가 함께 반영되거나 아무것도 반영되지 않으므로, 피처 정의가 절반만 적용된 상태가 되는 일은 없습니다.
- 그래프는 선언적입니다. 거기에 도달하는 단계가 아니라 그래프가 어떤 모습이어야 하는지를 설명합니다. Feature Form은 현재 그래프와 새 그래프의 차이를 파악하고 변경된 부분만 적용합니다.

`ff apply`가 변경을 받아들이면 Feature Form의 플래너는 목표 그래프를 데이터 인프라에서 실행되는 작업 DAG로 변환하여 새 데이터셋을 구체화하고, 변환을 실행하고, 온라인 저장소를 채웁니다. 그래프는 논리적 명세이고, 작업 DAG는 실행되는 계획입니다.

### 리소스 유형

그래프는 일곱 가지 리소스 유형으로 구성됩니다. Feature Form을 처음 접하는 사용자는 이를 용어 목록으로 익혀 두면 도움이 됩니다. 이 페이지의 다른 모든 개념이 이를 바탕으로 하기 때문입니다.

- **엔터티(Entities)** 는 `customer`나 `order`와 같이 피처가 설명하는 현실 세계의 객체를 식별합니다. 다른 리소스는 엔터티의 기본 키로 조인합니다. 값이 같은 비즈니스 엔터티를 식별하기만 하면 실제 열 이름은 테이블마다 다를 수 있습니다(`customer_id`, `user_id`, `id`).
- **데이터셋(Datasets)** 은 오프라인 저장소에 있는 기존 테이블, 뷰 또는 파일을 가리키고 이를 그래프에서 볼 수 있게 합니다. 데이터 자체는 있던 곳에 그대로 있으며, Feature Form은 이에 대한 핸들만 등록합니다.
- **변환(Transformations)** 은 기존 데이터셋에서 새 데이터셋을 생성하며, SQL 또는 Spark 작업으로 표현됩니다. 변환은 출력의 형태를 설명하고, 이를 실행하는 컴퓨팅은 공급자가 제공합니다.
- **피처(Features)** 는 모델이 추론 시점에 입력으로 읽는, 엔터티의 이름 있는 측정 가능한 특성입니다. 피처는 데이터셋(또는 변환)의 열에 연결되고, 선택적으로 집계(예: 7일 윈도에 대한 `SUM`)를 적용하며, 어떤 공급자가 그 계산을 담당하는지 선언합니다.
- **레이블(Labels)** 은 모델이 예측하도록 학습하는 목푯값, 즉 각 학습 예제에 연결된 알려진 결과입니다. 레이블은 피처와 같이 엔터티를 키로 하는 형태를 공유하지만, 온라인 제공이 아니라 오프라인 학습에 사용됩니다.
- **학습 세트(Training sets)** 는 엔터티 키와 시간으로 하나 이상의 피처를 레이블과 조인하므로, 오프라인 학습 작업이 입력을 직접 이어 붙이는 대신 시점이 정확한 단일 테이블을 읽습니다. 시점 정렬은 데이터 누수, 즉 레이블의 타임스탬프 시점에 실제로는 알 수 없었던 값을 가진 피처가 들어가는 것을 방지합니다.
- **피처 뷰(Feature views)** 는 엔터티의 관련 피처를 공유 정의, 구체화 정책, 제공 계약 아래로 묶습니다. 모델 제공 시스템이 추론 시점에 피처 값을 읽는 데 사용하는 기본 인터페이스이며, 다운스트림 애플리케이션이 직접 상호 작용하는 유일한 그래프 리소스입니다.

다음 예제 정의 파일은 위의 용어가 코드에서 어떻게 나타나는지 보여 줍니다.

```python
import featureform as ff
from datetime import timedelta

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
```

### 정의 파일과 `ff apply` {#definitions-files-and-ff-apply}

Python 정의 파일은 그래프가 어떤 모습이어야 하는지에 대한 신뢰할 수 있는 소스입니다. 이 파일은 Feature Form에 명령을 실행하기 위해서가 아니라 리소스를 선언하기 위해 Python을 사용합니다. `ff apply`를 실행하면 Feature Form이 파일을 임포트하고, 리소스를 수집하고, 이를 워크스페이스의 목표 상태로 취급합니다. Feature Form은 이 집합을 현재 그래프와 비교하고, 변경이 받아들여지면 새 그래프 버전을 커밋합니다.

기본적으로 `ff apply`는 워크스페이스의 현재 그래프를 파일에 정의된 리소스로 교체합니다. 파일에 없는 기존 리소스는 모두 제거 후보가 됩니다. 일부 집합만 적용하고 누락된 리소스를 그대로 두려면 대신 `ff apply --merge`를 실행하세요.

!!! note "참고"

    정의 파일은 인프라가 아니라 피처를 설명합니다. 공급자와 비밀 백엔드는 워크스페이스 관리자가 별도로 등록합니다. 정의 파일은 이름으로 공급자를 참조하며 공급자가 이미 존재한다고 가정합니다. 이러한 분리 덕분에 피처 작성자는 자격 증명과 인프라 선택을 다루지 않아도 됩니다.

정의 파일을 작성하고 적용하는 전체 과정은 [빠른 시작](quickstart.md)을 참고하세요. 전체 적용 수명 주기와 편집 과정은 [피처 정의하고 배포하기](define-and-deploy-features.md)와 [피처 업데이트하기](update-features.md)를 참고하세요.

## 비밀 정보와 비밀 참조

Feature Form은 평문이든, 해시된 형태든, 암호화된 형태든 어떤 형태로도 자격 증명을 저장하지 않습니다. 공급자 구성에는 별도로 등록된 비밀 백엔드를 가리키는 비밀 참조가 들어 있으며, Feature Form은 자격 증명이 필요한 순간에 참조를 해석합니다. 이 때문에 비밀 공급자를 먼저 등록합니다. 이후의 모든 공급자는 비밀 참조를 통해 비밀 공급자를 가리킵니다.

자격 증명을 그래프 밖에 두면 두 가지 중요한 결과가 있습니다.

- 그래프를 안전하게 검사하고 내보낼 수 있습니다. 그래프의 어떤 것에도 사용 가능한 자격 증명이 들어 있지 않습니다. 비밀 정보를 유출하지 않고 그래프를 다른 팀에 넘기거나, 버전을 관리하거나, 티켓에 붙여 넣을 수 있습니다.
- 참조를 해석하는 프로세스는 자격 증명이 실제로 필요한 프로세스입니다. 배포된 환경에서는 거의 항상 로컬 CLI 셸이 아니라 Feature Form 서버입니다. `env:PG_PASSWORD`와 같은 참조는 사용자의 환경이 아니라 서버의 프로세스 환경에서 읽습니다.

모든 새 워크스페이스는 내장 `env` 비밀 공급자와 함께 만들어지므로, 로컬 개발에서 `env:` 참조가 바로 동작합니다. `env` 백엔드는 교체와 감사를 제공하지 않고 프로세스 목록에 값을 노출하므로, 프로덕션 배포에서는 일반적으로 Vault, Kubernetes secrets 또는 AWS Secrets Manager 백엔드를 대신 등록합니다.

워크스페이스에 비밀 공급자를 등록하려면 [비밀 공급자 구성하기](https://redis.io/docs/latest/develop/ai/featureform/register-providers/#configure-secret-providers)를 참고하세요.

## 공급자

공급자는 워크스페이스와 외부 시스템의 연결입니다. 공급자에는 호스트, 포트, 자격 증명 참조, 그리고 Feature Form이 해당 시스템과 통신하는 데 필요한 모든 구성이 들어 있습니다. 그래프의 리소스는 이름으로 공급자를 참조하므로, 공급자를 사용하는 리소스를 적용하기 전에 워크스페이스에 공급자를 등록해야 합니다.

모든 공급자는 워크스페이스를 위해 할 수 있는 작업의 종류를 나타내는 하나 이상의 역할을 맡습니다.

| 역할            | 하는 일                                                            |
| --------------- | ----------------------------------------------------------------------- |
| `offline-store` | 그래프가 읽는 배치 데이터와 구체화된 데이터셋을 보관합니다.        |
| `online-store`  | 구체화된 피처 값을 낮은 지연 시간으로 애플리케이션에 제공합니다.      |
| `compute`       | 변환과 구체화 작업을 실행합니다.                          |
| `streaming`     | 워크스페이스를 스트리밍 소스에 연결합니다.                            |

하나의 공급자가 둘 이상의 역할을 맡는 경우가 많습니다. 예를 들어 Postgres는 데이터셋을 보관하는 같은 인스턴스가 이에 대해 SQL 변환을 실행할 수 있으므로 일반적으로 `offline-store`와 `compute` 둘 다로 등록됩니다. 문서화된 통합과 일반적인 역할은 다음과 같습니다.

| 공급자          | 일반적인 역할                  |
| ----------------- | ------------------------------ |
| Postgres          | `offline-store`, `compute`     |
| Redis             | `online-store`                 |
| S3                | `offline-store`                |
| Spark             | `compute`                      |
| Iceberg 카탈로그   | `offline-store`                |

역할 모델 덕분에 그래프의 이식성이 유지됩니다. 피처 정의는 컴퓨팅이 dev에서는 Postgres이고 prod에서는 Spark라는 사실을 신경 쓰지 않으며, 어떤 공급자가 `compute` 역할을 맡는다는 것만 중요합니다.

워크스페이스에 공급자를 등록하려면 [공급자 등록하기](https://redis.io/docs/latest/develop/ai/featureform/register-providers/)를 참고하세요.

## 피처 뷰와 제공

피처 뷰는 그래프의 다른 모든 것이 결국 흘러 들어가는 리소스입니다. 애플리케이션은 피처 뷰를 쿼리하여 엔터티의 최신 피처를 가져옵니다.

피처 뷰는 다음을 선언합니다.

- 조회 키로 사용되는 엔터티(예: `customer`).
- 노출하는 피처 목록.
- 구체화된 값을 보관하는 온라인 공급자(일반적으로 Redis).
- 오프라인 데이터에서 해당 값을 생성하는 구체화 엔진.

예를 들면 다음과 같습니다.

```python
customer_risk_view = ff.FeatureView(
    name="customer_risk_feature_view",
    entity="customer",
    features=[customer_total_amount_7d, customer_transaction_count_7d],
    inference_store="demo_redis",
)
```

### 피처 뷰 요구 사항

애플리케이션이 피처 뷰에서 읽을 수 있으려면 먼저 다음 조건을 충족해야 합니다.

- 피처 뷰가 가리키는 온라인 공급자가 등록되어 있고 접근 가능해야 합니다.
- 피처 뷰를 도입한 그래프 버전이 커밋되어 있어야 합니다.
- 구체화가 쿼리하려는 엔터티의 값을 채웠어야 합니다.

이 중 하나라도 없으면 읽기는 오래된 데이터를 반환하는 대신 즉시 실패합니다.

### 제공 인터페이스

애플리케이션은 다음 세 가지 인터페이스 중 어느 것으로도 피처 값을 읽을 수 있습니다.

- gRPC 서비스(`ServingService.Serve` 및 `ServingService.GetServingMetadata`).
- REST 엔드포인트(`POST /api/v1/serve`).
- Python 클라이언트(`client.serve(...)`).

!!! note "참고"

    피처 값 읽기와 제공 메타데이터 읽기는 별도의 RBAC 권한으로 관리됩니다. 예를 들어 대시보드 사용자는 실제 값에 대한 접근 권한 없이 피처 뷰 스키마에 접근할 수 있으며, 그 반대도 가능합니다.

애플리케이션에서 피처 뷰로 제공하려면 [피처 제공하기](serve-features.md)를 참고하세요. 데이터셋, 학습 세트 또는 피처 뷰를 직접 검사하려면 [데이터 쿼리하기](query-data.md)를 참고하세요.

## 다음 단계

- [빠른 시작](quickstart.md): 이 페이지의 모든 개념을 사용해 보는 하나의 전체 과정입니다.
- [워크스페이스 관리하기](manage-workspace.md): 워크스페이스를 만들고, 검사하고, 업데이트하고, 삭제합니다.
- [공급자 등록하기](https://redis.io/docs/latest/develop/ai/featureform/register-providers/): 워크스페이스를 Postgres, Redis, S3, Spark 또는 Iceberg 카탈로그에 연결하고 비밀 백엔드를 등록합니다.
- [피처 정의하고 배포하기](define-and-deploy-features.md): 정의 파일을 작성하고 `ff apply`를 실행합니다.
- [피처 업데이트하기](update-features.md): 첫 적용 후 그래프를 반복적으로 개선합니다.
- [피처 제공하기](serve-features.md): 애플리케이션에서 피처 뷰를 읽습니다.
- [데이터 쿼리하기](query-data.md): 데이터셋, 학습 세트, 피처 뷰를 직접 검사합니다.
