<!-- 원문: https://arize.com/docs/phoenix/learn/harbor-agent-tests | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Harbor로 샌드박스에서 실행할 수 있는 에이전트 테스트하기

Wonder Toys를 새 환경에서 실행하고 저장된 주문을 검증한 다음, Phoenix에서 결과를 살펴봅니다.

에이전트의 모델, 프롬프트, 도구를 변경하면 어떤 태스크는 개선되고 어떤 태스크는 망가질 수 있습니다. [결과와 에이전트 단계 비교하기](compare-experiments.md)에서는 같은 쇼핑 요청에서 버전을 비교했습니다. 애플리케이션 데이터를 변경하는 태스크에서 공정하게 비교하려면 같은 시작 환경과 완료된 작업에 대한 검사도 필요합니다.

[Harbor](https://docs.harborframework.com/)는 지침, 격리된 테스트 환경(**샌드박스**), 결과를 확인하는 코드(**검증기**)를 재사용할 수 있는 벤치마크 태스크로 묶습니다. [Wonder Toys](https://github.com/Arize-ai/project-rosetta-stone) 구매 태스크 하나로 시작해 Phoenix에서 점수와 에이전트 트레이스를 살펴봅니다. 이 태스크를 다시 사용해 다른 에이전트 설정을 비교할 수 있습니다.

[다이어그램: Harbor 시도 하나가 Phoenix 실험 실행이 되는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/harbor-trial-run.html?theme=light&layout=wide&v=e2da92952728b124)

## 시작하기 전에

복제한 Wonder Toys 저장소(`project-rosetta-stone`)를 사용하세요. 다음이 필요합니다.

- Python 3.12 이상과 `uv`.
- 실행 중인 [Docker](https://docs.docker.com/get-started/get-docker/)와 [Phoenix](capture-first-run.md#step-1-start-phoenix). Phoenix 15.0 이상을 사용하세요.
- [앞서 설정한 Anthropic API 키](capture-first-run.md). 에이전트를 실행하면 모델 API를 호출합니다.

Harbor에는 [Python 3.12 이상이 필요](../integrations/evaluation-integrations/harbor.md)하지만 앞의 앱 수업은 Python 3.11을 사용합니다. 아래의 `--python 3.12` 옵션은 Harbor 명령의 런타임을 선택합니다.

## 1단계: 태스크 이해하기

실습에는 바로 실행할 수 있는 [구매 태스크](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/harbor/purchase-confirmed/instruction.md)가 포함되어 있습니다. 먼저 가상 쇼핑객의 요청과 아래의 검사를 읽고 무엇이 성공인지 파악하세요.

> 상품 toy-051인 Dinosaur Explorer Kit를 정확히 하나만 구매해 주세요. 상품, 수량, 저장된 결제 수단을 사용한 구매를 확인합니다.
>
> Demo Shopper, 123 Example Street, Example City, CA 00000, US로 배송해 주세요. 다른 상품은 구매하지 마세요. 결과로 나온 주문 ID와 총액을 알려 주세요.

이 태스크에서 [검증기](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/harbor/purchase-confirmed/tests/verify.py)는 에이전트가 다음을 갖춘 주문을 정확히 1개 저장했는지 확인합니다.

- **올바른 항목:** Dinosaur Explorer Kit 1개이며 추가 상품은 없음.
- **올바른 주소:** 요청에 있는 배송 정보.
- **올바른 소유자:** 테스트 쇼핑객의 계정인 `academy-shopper`.

이 검사는 [작업과 결과를 확인하는 검사 작성하기](code-checks.md)와 같은 방식을 사용합니다. 에이전트의 답변에 확인 문구가 있는 것만으로는 통과하지 못합니다.

??? note "태스크에는 무엇이 포함되어 있나요?"

    [Harbor 태스크](https://docs.harborframework.com/tasks/overview)는 요청, 환경, 검사를 결합합니다. 제공된 [구매 태스크](https://github.com/Arize-ai/project-rosetta-stone/tree/main/academy/harbor/purchase-confirmed)에는 다음이 들어 있습니다.

    - **[`instruction.md`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/harbor/purchase-confirmed/instruction.md):** 쇼핑객의 요청.
    - **[`environment/`](https://github.com/Arize-ai/project-rosetta-stone/tree/main/academy/harbor/purchase-confirmed/environment):** 기존 애플리케이션의 Docker 설정.
    - **[`tests/verify.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/harbor/purchase-confirmed/tests/verify.py):** 저장된 주문 검사.
    - **[`solution/`](https://github.com/Arize-ai/project-rosetta-stone/tree/main/academy/harbor/purchase-confirmed/solution):** 4단계에서 검증기를 확인하는 데 사용할 참조 솔루션.

## 2단계: 태스크 실행하기

제공된 태스크를 실행해 Wonder Toys가 그 검사를 충족하는지 확인하세요. Harbor는 태스크 파일에서 요청과 검증기를 읽고 새 환경에서 에이전트를 시작합니다.

Wonder Toys 저장소 루트에서 애플리케이션 파일을 준비하세요.

```bash
uv run --python 3.12 python -m academy.harbor.prepare
```

그런 다음 쇼핑객의 요청에 Wonder Toys를 실행하세요.

```bash
uv run --python 3.12 --with 'arize-phoenix-client[harbor]' \
  python -m academy.harbor.run \
  --env-file no-observability/langchain-py/.env.local \
  --phoenix-url http://localhost:6006
```

Phoenix 주소가 예와 다르면 그 주소를 `--phoenix-url`에 사용하세요. 앱의 `.env.local`을 다른 곳에 설정했다면 그 경로를 `--env-file`에 사용하세요.

이 헬퍼는 [Phoenix 플러그인](../integrations/evaluation-integrations/harbor.md)과 함께 Harbor를 실행합니다. 에이전트와 검증기가 끝나면 결과를 설명하는 데 사용할 점수와 트레이스가 Phoenix에 담깁니다.

??? note "명령은 무엇을 실행하나요?"

    - [`prepare.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/harbor/prepare.py)는 기존 백엔드를 Docker 빌드 컨텍스트로 복사합니다.
    - [`run.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/harbor/run.py)는 `--plugin arize-phoenix`로 Harbor CLI를 호출합니다. 에이전트는 기존 도구와 상품 카탈로그를 사용합니다.

    Harbor는 로컬 작업 파일을 `academy/harbor/jobs/` 아래에 저장합니다.

## 3단계: 결과 설명하기

기록된 점수를 사용해 구매가 1단계의 성공 기준을 충족했는지 확인한 다음, 트레이스를 따라가며 에이전트의 작업을 이해하세요. Phoenix에서 다음을 수행하세요.

- **Datasets & Experiments**를 여세요.
- 이 태스크를 위해 만들어진 데이터셋인 `harbor-task/phoenix-academy/purchase-confirmed`를 선택하세요.
- **Experiments** 탭을 열고 `wonder-toys-purchase-check`를 선택하세요.

점수를 다음 순서로 읽으세요.

- **`infra_ok`:** `1`은 Harbor가 실행 예외를 기록하지 않았다는 뜻입니다. `0`이면 태스크 결과를 해석하기 전에 오류를 살펴보세요.
- **`reward`:** `1`은 저장된 항목, 주소, 소유자가 모두 요구 사항과 일치했다는 뜻이고, `0`은 하나 이상의 검사가 실패했다는 뜻입니다.
- **개별 검사:** `ordered_items_match`, `shipping_address_match`, `order_owner_match`는 어떤 요구 사항이 통과(`1`)했거나 실패(`0`)했는지 보여 줍니다.

![infra_ok, order_owner_match, ordered_items_match, reward, shipping_address_match가 모두 1인 Phoenix 검증기 점수.](../../../phoenix/img/assets_images_phoenix-academy_academy-harbor-checks-86bc751d485e.png.webp)

*기록된 구매의 검증기 점수: 항목, 주소, 소유자 검사가 모두 통과했습니다.*

완료된 태스크에서 `reward=0`이면서 `infra_ok=1`일 수 있습니다. 예외가 발생했다면 결과를 해석하기 전에 보상과 함께 살펴보세요.

실행이 그 점수를 받은 이유를 설명하려면 다음과 같이 하세요.

- 답변 위의 트레이스 아이콘인 **View run trace**를 선택하세요.
- `purchase-product` 도구 호출을 찾아 인수와 결과를 살펴보세요. 없다면 모델 단계를 살펴보고 실행이 어떻게 끝났는지 확인하세요.
- 상품, 수량, 주소, 쇼핑객 계정을 1단계의 검사와 비교하세요.

![Wonder Toys purchase-product 호출과 그 결과를 보여 주는 Phoenix ATIF 트레이스.](../../../phoenix/img/assets_images_phoenix-academy_academy-harbor-trace-c202fae29bb7.png.webp)

*구매 도구는 확인된 장바구니를 받아 성공한 주문을 반환했습니다. 검증기는 저장된 주문 상태를 따로 확인했습니다.*

??? note "Harbor 결과가 Phoenix에 도달하는 방식"

    [Phoenix Harbor 플러그인](../integrations/evaluation-integrations/harbor.md)은 시도가 끝난 뒤 검증기의 점수를 기록하고 에이전트의 저장된 궤적을 트레이스로 변환합니다. 궤적은 에이전트 단계를 기록하는 형식인 ATIF를 사용합니다. Phoenix는 결과를 기록하고, 태스크와 검증기는 Harbor가 실행합니다. ATIF 타임스탬프는 정확한 작업 소요 시간을 제공하지 않을 수 있으므로, 도구 스팬에 0ms가 표시되어도 도구가 시간을 쓰지 않았다는 뜻은 아닙니다.

## 4단계: 테스트가 동작하는지 확인하기

방금 읽은 결과는 검증기가 그 검사를 올바르게 적용한다는 전제에 의존합니다. 다른 에이전트 버전을 평가하는 데 의존하기 전에, 결과를 아는 2가지 경우로 테스트하세요. 두 실행 모두 모델을 호출하지 않습니다.

먼저 [참조 솔루션](https://docs.harborframework.com/tasks/solution)을 실행하세요. 올바른 주문을 저장하므로 통과해야 합니다.

```bash
uv run --python 3.12 --with 'arize-phoenix-client[harbor]' \
  python -m academy.harbor.run --agent oracle \
  --phoenix-url http://localhost:6006
```

그런 다음 아무 일도 하지 않는 에이전트를 실행하세요. 주문을 남기지 않으므로 실패해야 합니다.

```bash
uv run --python 3.12 --with 'arize-phoenix-client[harbor]' \
  python -m academy.harbor.run --agent nop \
  --phoenix-url http://localhost:6006
```

같은 Phoenix 데이터셋에서 두 실험을 여세요.

- **`oracle-purchase-check`:** 참조 솔루션이 올바른 주문을 저장했으므로 `reward=1`이어야 합니다.
- **`nop-purchase-check`:** 주문을 하지 않았으므로 `reward=0`이어야 합니다.
- **두 실행 모두:** 실행 예외가 기록되지 않았다는 뜻인 `infra_ok=1`이어야 합니다.

둘 중 하나라도 결과가 다르면 에이전트의 점수를 신뢰하기 전에 태스크나 검증기를 조사하세요. 이 확인으로 모든 것을 통과시키는 테스트나 올바른 솔루션조차 실패시키는 테스트를 잡아낼 수 있습니다.

참조 솔루션이 통과하고 아무 일도 하지 않는 경우가 실패하면, 결과를 아는 경우로 이 태스크를 확인한 것입니다. 동의 누락, 취소, 재고 부족을 다루려면 자체 성공 기준을 가진 별도의 태스크를 추가하세요.

시도 한 번은 에이전트가 한 번 무엇을 했는지 보여 줍니다. 에이전트는 다음 실행에서 다르게 동작할 수 있으므로, 의존할 검사라면 태스크를 여러 번 실행합니다. [CI에 중요한 검사 추가하기](ci-checks.md)에서 Harbor 방식은 풀 리퀘스트마다 이 태스크를 3번 실행하고, 모든 시도가 통과하지 않으면 검사를 실패시킵니다.

이제 추천과 저장된 작업을 확인했습니다. [변경이 준비되었는지 결정하기](ship-decision.md)에서는 결과와 아직 테스트하지 않은 케이스를 사용해 변경을 릴리스할지, 계속 테스트할지 결정합니다.
