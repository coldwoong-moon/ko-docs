<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/best-practices/index-mgmt-best-practices/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Search를 위한 인덱스 관리 모범 사례

## Redis Search 인덱스 관리 소개

Redis Search는 구조화, 반구조화, 비구조화 데이터에 대해 복잡한 검색 및 쿼리 작업을 실행하는 강력한 도구입니다. 인덱스는 이 기능의 중추로, 빠르고 효율적인 데이터 검색을 가능하게 합니다.
최적의 성능, 확장성, 리소스 활용을 위해서는 이러한 인덱스를 적절히 관리하는 것이 필수적입니다.

이 안내서에서는 Redis Search 인덱스를 수명 주기 전반에 걸쳐 관리하기 위한 모범 사례를 설명합니다. 다음에 대한 권장 사항을 제공합니다.

- 쿼리 패턴에 맞게 인덱스를 계획하고 만들기.
- 인덱스 별칭을 사용하여 스키마 업데이트를 관리하고 가동 중단 시간 최소화하기.
- 인덱스 채우기를 모니터링하고 확인하여 쿼리 준비 상태 보장하기.
- 쿼리 프로파일링과 메모리 관리를 통해 성능 최적화하기.
- 독립 실행형 및 클러스터형 Redis 환경 모두에서 인덱스를 유지 관리하고 확장하기.
- 인덱스 관리의 버전 관리, 테스트, 자동화.

## 인덱스 관리가 중요한 이유

인덱스는 쿼리 속도와 리소스 소비에 직접 영향을 줍니다.
제대로 관리되지 않은 인덱스는 메모리 사용량 증가, 쿼리 시간 증가, 데이터 일관성 유지의 어려움으로 이어질 수 있습니다.
이 안내서에 설명된 전략을 따르면 다음을 할 수 있습니다.

- 운영 오버헤드를 줄입니다.
- 애플리케이션 성능을 개선합니다.
- 스키마 변경 중에 원활한 전환을 보장합니다.
- 늘어나는 데이터 집합에 맞춰 효율적으로 확장합니다.

## 전략적으로 인덱스 계획하기

인덱스를 전략적으로 계획하려면 애플리케이션의 쿼리 패턴을 이해하고 그에 맞게 인덱스를 조정해야 합니다.
먼저 애플리케이션이 수행하는 검색 유형(전문 검색, 범위 쿼리, 지리 공간 조회 등)과 관련된 필드를 파악합니다.
필드를 목적에 따라 분류합니다. 검색 가능한 필드(예: 전문 검색용 [`TEXT`](../indexing/field-and-type-options.md#text-fields)), 필터링 가능한 필드(예: 정확한 일치 검색용 [`TAG`](../indexing/field-and-type-options.md#tag-fields)), 정렬 가능한 필드(예: 범위 쿼리나 정렬용 [`NUMERIC`](../indexing/field-and-type-options.md#numeric-fields))입니다.
필드 타입을 의도한 용도에 맞추고, 리소스를 절약하기 위해 거의 쿼리하지 않는 필드는 인덱싱하지 않습니다. 인덱스 타입의 목록은 다음과 같습니다.

- [`TEXT`](../indexing/field-and-type-options.md#text-fields): 자유 텍스트 검색에 `TEXT`를 사용하고, 일부 필드가 더 중요하면 가중치를 설정합니다.
- [`TAG`](../indexing/field-and-type-options.md#tag-fields): 정확한 일치와 필터링이 유용한 범주형 데이터(예: 제품 카테고리)에 `TAG`를 사용합니다.
- [`NUMERIC`](../indexing/field-and-type-options.md#numeric-fields): 숫자 범위(예: 가격, 타임스탬프)에 `NUMERIC`을 사용합니다.
- [`GEO`](../indexing/field-and-type-options.md#geo-fields): 지리 공간 좌표(예: 위도/경도)에 `GEO`를 사용합니다.
- [`GEOSHAPE`](../indexing/field-and-type-options.md#geoshape-fields): 위치를 점으로 나타낼 뿐 아니라 도형을 정의하고 점과 도형 사이의 상호 작용을 쿼리하는 데(예: 감싸는 도형 안에 포함된 모든 점 찾기) `GEOSHAPE`를 사용합니다.
- [`VECTOR`](../indexing/field-and-type-options.md#vector-fields): 고차원 유사도 검색에 `VECTOR`를 사용합니다.

이러한 인덱스 타입을 가장 잘 사용하는 방법에 대한 논의와 예제는 [이 페이지들](../query/index.md)을 참고하세요.

다음으로 샘플 데이터 집합에서 쿼리를 시뮬레이션하여 잠재적인 병목 지점을 파악합니다.
[`FT.PROFILE`](https://redis.io/docs/latest/commands/ft.profile/) 같은 도구를 사용하여 쿼리 실행을 분석하고 필요하면 스키마를 다듬습니다.
예를 들어 결과의 우선순위를 정하기 위해 `TEXT` 필드에 가중치를 할당하거나, [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/)의 `PREFIX` 옵션을 사용하여 인덱싱을 특정 키 패턴으로 제한합니다. 인덱스를 만들 때 여러 `PREFIX` 절을 사용할 수 있다는 점에 유의하세요([아래](#index-creation) 참고).
인덱스를 만든 후에는 실제 쿼리로 성능을 검증하고 다음과 같은 사용 가능한 도구로 사용량을 모니터링합니다.

- [`FT.EXPLAIN`](https://redis.io/docs/latest/commands/ft.explain/)과 [`FT.EXPLAINCLI`](https://redis.io/docs/latest/commands/ft.explaincli/)를 사용하면 Redis Search가 주어진 검색 쿼리를 어떻게 파싱하는지 볼 수 있습니다. `FT.EXPLAIN`은 쿼리 실행 계획의 구조화된 세부 내역을 반환하고, `FT.EXPLAINCLI`는 더 쉽게 해석할 수 있도록 더 읽기 쉬운 트리 형태로 보여 줍니다. 이 명령은 쿼리 구조를 진단하고 의도한 로직과 일치하는지 확인하는 데 유용합니다.
- [`FT.INFO`](https://redis.io/docs/latest/commands/ft.info)는 인덱싱된 문서 수, 메모리 사용량, 구성 설정을 포함하여 인덱스에 대한 자세한 통계를 제공합니다. 인덱스 증가를 모니터링하고, 메모리 소비를 평가하고, 인덱스 구조를 확인하여 잠재적인 비효율성을 감지하는 데 도움이 됩니다.
- [`FT.PROFILE`](https://redis.io/docs/latest/commands/ft.profile/)은 실행 세부 정보를 수집하면서 쿼리를 실행하므로 쿼리 성능 병목 지점을 드러내는 데 도움이 됩니다. 처리 시간, 키 접근, 필터 적용에 대한 통찰을 제공하므로 복잡한 쿼리를 미세 조정하고 검색 효율성을 최적화하는 데 매우 중요한 도구입니다.

과도하게 인덱싱하지 마세요. 모든 필드를 인덱싱하면 메모리 사용량이 늘어나고 업데이트가 느려질 수 있습니다.
계획한 쿼리에 필수적인 필드만 인덱싱하세요.

## 인덱스 생성 {#index-creation}

- [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/) 명령을 사용하여 인덱스 스키마를 정의합니다.
- `TEXT` 필드에 가중치를 할당하여 전문 검색 결과에서 특정 필드의 우선순위를 높입니다.
- `PREFIX` 옵션을 사용하여 인덱싱을 특정 패턴의 키로 제한합니다.
    인덱스를 만들 때 여러 PREFIX 절을 사용하면 단일 인덱스로 여러 키 패턴을 인덱싱할 수 있습니다. 이는 다음과 같은 여러 시나리오에서 유용합니다.

    - Redis 데이터베이스가 서로 다른 유형의 엔터티를 구별되는 키 접두사(예: `user:123`, `order:456`)로 저장하는 경우, 여러 접두사를 지정하여 단일 인덱스로 둘 다 다룰 수 있습니다. 예를 들면 다음과 같습니다.

        ```bash
        FT.CREATE my_index ON HASH PREFIX 2 "user:" "order:" SCHEMA name TEXT age NUMERIC status TAG
        ```

        이 방식을 사용하면 별도의 인덱스 없이 여러 엔터티 유형을 검색할 수 있습니다.

    - 여러 인덱스를 따로 쿼리하는 대신 단일 쿼리로 관련 데이터 구조를 검색할 수 있습니다. 통합된 연락처 인덱스에서 고객과 공급업체 레코드를 모두 검색하는 것처럼 데이터 구조가 공통 필드를 공유할 때 특히 유용합니다.

    - 비슷한 데이터 타입에 대해 여러 인덱스를 유지하면 메모리와 쿼리 성능 측면에서 비효율적일 수 있습니다. 여러 접두사를 사용하여 하나의 인덱스로 데이터를 통합하면 키를 구별하여 구성하면서도 오버헤드를 줄일 수 있습니다.

    - 데이터 모델이 발전하여 새로운 키 패턴이 도입되는 경우, 처음부터 여러 `PREFIX` 절을 사용하면 전체를 다시 인덱싱하지 않고도 향후 호환성을 보장할 수 있습니다.

- 데이터 로드 전략: 큰 데이터 집합으로 작업할 때는 인덱스를 만들기 전에 데이터를 Redis에 로드합니다. 데이터 구조에 맞게 `ON HASH` 또는 `ON JSON` 옵션을 사용합니다.

## 인덱스 별칭

인덱스 별칭은 기반 인덱스에 대한 추상화된 이름 역할을 하므로, 애플리케이션이 실제 인덱스 이름 대신 별칭을 참조할 수 있습니다. 이 방식은 스키마 업데이트와 인덱스 관리를 단순화합니다.

인덱스 별칭에는 다음을 포함한 여러 사용 사례가 있습니다.

- 스키마 업데이트: 인덱스 스키마를 업데이트할 때 새 인덱스를 만들고 같은 별칭을 연결합니다. 이를 통해 애플리케이션 수준의 변경 없이 원활하게 전환할 수 있습니다.
- 버전 관리: 별칭을 사용하여 인덱스의 여러 버전을 관리합니다. 예를 들어 처음에는 products 별칭을 `products_v1`에 할당하고, 나중에 스키마가 발전하면 `products_v2`에 할당합니다.
- 테스트와 롤백: 단계적 배포 중에 테스트 인덱스에 별칭을 할당합니다. 문제가 발생하면 별칭을 안정적인 인덱스로 빠르게 되돌립니다.

별칭에 대한 모범 사례는 다음과 같습니다.

- 당장 스키마 변경이 예상되지 않더라도 초기 설정 중에 항상 인덱스의 별칭을 만듭니다.
- 혼란을 피하기 위해 명확하고 설명적인 별칭 이름(예: `users_current` 또는 `orders_live`)을 사용합니다.
- 예측 가능한 쿼리 결과를 유지하기 위해 별칭이 한 번에 하나의 인덱스만 가리키도록 합니다.
- 별칭을 사용하여 테넌트별 접근을 제공합니다. 예를 들어 쿼리 성능을 격리하기 위해 `tenant1_products`와 `tenant2_products` 같은 테넌트별 별칭을 서로 다른 인덱스에 할당합니다.

별칭 관리 도구는 다음과 같습니다.

- 별칭 할당: [`FT.ALIASADD`](https://redis.io/docs/latest/commands/ft.aliasadd/) `my_alias my_index`
- 별칭 업데이트: [`FT.ALIASUPDATE`](https://redis.io/docs/latest/commands/ft.aliasupdate/) `my_alias new_index`
- 별칭 제거: [`FT.ALIASDEL`](https://redis.io/docs/latest/commands/ft.aliasdel/) `my_alias`

별칭 모니터링과 문제 해결 방법은 다음과 같습니다.

- `FT.INFO` 명령을 사용하여 어떤 별칭이 인덱스와 연결되어 있는지 확인합니다.
- 별칭이 항상 유효한 인덱스를 가리키고 스키마 변경 중에 올바르게 업데이트되는지 확인합니다.

## 인덱스 채우기 모니터링하기

- `FT.INFO` 명령을 사용하여 `num_docs`와 `indexing` 필드를 모니터링하고 예상되는 모든 문서가 인덱싱되었는지 확인합니다.

    ```bash
    FT.INFO my_new_index
    ```

- 샘플 쿼리로 데이터를 검증하여 올바르게 인덱싱되었는지 확인합니다.

    ```bash
    FT.SEARCH my_new_index "*"
    ```

- `FT.PROFILE`을 사용하여 쿼리 계획을 분석하고 성능을 검증합니다.

    ```bash
    FT.PROFILE my_new_index SEARCH QUERY "your_query"
    ```

- 문서 수와 쿼리 결과를 주기적으로 확인하는 스크립트를 구현합니다. 예를 들어 Python에서는 다음과 같습니다.

    ```python
    import redis

    def check_index_readiness(index_name, expected_docs):
        r = redis.Redis(host='localhost', port=6379, decode_responses=True)
        info = r.ft(index_name).info()
        num_docs = int(info['num_docs'])
        return num_docs >= expected_docs

    if check_index_readiness('my_new_index', 100000):
        print("Index is fully populated!")
    else:
        print("Index is still populating...")
    ```

## 인덱스 성능 모니터링하기

- `FT.PROFILE` 명령을 사용하여 쿼리 성능을 분석하고 병목 지점을 파악합니다.
- [`INFO`](https://redis.io/docs/latest/commands/info/) `memory`와 `FT.INFO` 명령으로 메모리 사용량을 정기적으로 모니터링하여 증가 패턴을 감지하고 리소스 할당을 최적화합니다.

## 인덱스 유지 관리

- 스키마 변경이 필요하면 업데이트된 스키마로 새 인덱스를 만들고 인덱스가 준비되면 별칭을 다시 할당합니다.
- [Redis 키 만료](../../../using-commands/keyspace.md#key-expiration)를 사용하여 오래된 레코드를 자동으로 제거하고 인덱스를 간결하게 유지합니다.

### FT.ALTER와 별칭 비교

기존 인덱스를 다시 만들지 않고 새 필드를 추가해야 할 때는 [`FT.ALTER`](https://redis.io/docs/latest/commands/ft.alter/)를 사용하여 가동 중단 시간과 리소스 사용을 최소화합니다. 그러나 `FT.ALTER`는 기존 필드를 제거하거나 수정할 수 없으므로 유연성이 제한됩니다.

필드 타입 수정이나 필드 제거처럼 다시 인덱싱해야 하는 스키마 변경을 할 때는 인덱스 별칭을 사용합니다. 이 경우 업데이트된 스키마로 새 인덱스를 만들고 채운 다음, `FT.ALIASUPDATE`를 사용하여 애플리케이션 기능을 중단하지 않고 쿼리를 새 인덱스로 원활하게 전환합니다.

## 확장과 고가용성

- 클러스터형 Redis 설정에서는 쿼리 비효율을 막기 위해 키 분포를 염두에 두고 인덱스를 설계합니다.
- 노드 전반에서 일관된 쿼리 동작을 보장하기 위해 복제본 승격 시 인덱스가 어떻게 동작하는지 테스트합니다.

## 버전 관리와 테스트

- 스키마를 변경할 때는 이전 인덱스와 함께 새 버전의 인덱스를 만들고 데이터를 점진적으로 마이그레이션합니다.
- 인덱스 변경 사항을 프로덕션에 배포하기 전에 스테이징 환경에서 테스트합니다.

## 정리하기

- [`FT.DROPINDEX`](https://redis.io/docs/latest/commands/ft.dropindex/) 명령을 사용하여 사용하지 않는 인덱스를 제거하고 메모리를 확보합니다. 의도하지 않은 데이터 삭제를 피하려면 `DD`(Delete Documents) 플래그를 주의해서 사용하세요.
- 데이터가 더 이상 필요하지 않다면 삭제된 인덱스와 이전에 연결되었던 키가 남아 있지 않은지 확인합니다.

## 문서화와 자동화

- 향후 유지 관리를 쉽게 하기 위해 인덱스 구성을 문서화합니다.
- 스크립트나 오케스트레이션 도구를 사용하여 인덱스 생성, 모니터링, 정리를 자동화합니다.
