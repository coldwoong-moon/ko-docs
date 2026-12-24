<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/intent-router/manage-routers/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Router 관리하기

임베딩 모델을 선택하고, Router를 만들고, 준비될 때까지 기다리고, 업데이트하거나 일시 중단하거나 삭제합니다.

컨트롤 플레인을 사용하여 애플리케이션이 인텐트를 작성하고 일치시키는 Router를 만듭니다. Router는 인텐트 집합의 구성 및 인가 경계입니다. [Redis Intent Router 개념](concepts.md#routers)을 참고하세요.

## 시작하기 전에 {#before-you-begin}

이 작업에는 플랫폼 팀이 보유한 컨트롤 플레인 URL과 관리자 토큰이 필요합니다. [인증과 인가](https://redis.io/docs/latest/operate/iris/intent-router/self-managed/authentication/)를 참고하세요. 관리자 토큰은 배포의 모든 Router를 관리하므로 에이전트와 애플리케이션 구성에 넣지 마세요.

예제를 실행할 셸에서 다음 값을 내보냅니다.

```bash
export IRIS_INTENT_ROUTER_SERVICE_URL='<control-plane-url>'
export IRIS_INTENT_ROUTER_SERVICE_TOKEN='<admin-token>'
```

예제는 Python(`IntentRouter.from_env().service`), TypeScript(`IntentRouterService`), cURL, `iris intent-router service` 명령을 사용하며, 모두 이 변수들을 읽습니다. Python 및 TypeScript 클라이언트는 각 응답을 `headers`와 함께 `result`로 반환합니다.

`iris intent-router service create`는 애플리케이션에 필요한 `IRIS_INTENT_ROUTER_*` 값을 출력하므로 `IRIS_INTENT_ROUTER_URL`에 데이터 플레인 URL도 필요합니다. `--write-env PATH` 또는 `--json`을 사용하면 Identity Service를 통해 에이전트 키도 발급하며, 이때는 `IRIS_IDENTITY_URL`과 `IRIS_IDENTITY_TOKEN`이 필요합니다. CLI 예제는 키 없이 Router를 만듭니다. 페이지 전체에서 하나의 탭을 따르세요. 클라이언트를 선택하려면 [개발자 안내서](developer-guide.md#choose-a-client)를 참고하세요.

## 임베딩 모델 선택하기

Router의 임베딩 모델은 일치가 표현을 얼마나 잘 이해하는지를 결정하며, Router를 만든 후에는 변경할 수 없습니다. 배포에서 제공하는 모델을 나열하세요. 임베딩 모델의 `purpose`는 `EMBEDDING`이며, `purpose=EMBEDDING`으로 목록을 필터링할 수 있습니다.

=== "Python"

    ```python
    models = service.list_models(purpose="EMBEDDING").result.items
    for model in models:
        print(model.provider, model.model, model.dimensions, model.authorization)
    ```

=== "TypeScript"

    ```typescript
    const { result: models } = await service.listModels("EMBEDDING");
    for (const model of models.items) {
      console.log(model.provider, model.model, model.dimensions, model.authorization);
    }
    ```

=== "cURL"

    ```shell
    SERVICE_API="${IRIS_INTENT_ROUTER_SERVICE_URL%/}/iris/v1/intent"
    curl --fail-with-body --silent --show-error \
      "$SERVICE_API/models?purpose=EMBEDDING" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_SERVICE_TOKEN" > models.json
    jq -c '.items[] | {provider, model, dimensions, authorization}' models.json
    ```

=== "CLI"

    ```shell
    iris --json intent-router service models --purpose embedding > models.json
    jq -c '.items[] | {provider, model, dimensions, authorization}' models.json
    ```

각 모델은 `provider`, `model`, `dimensions`를 보고합니다. 같은 세 값을 Router의 `vectorSpace`로 전달하세요. 자체 관리형 배포는 관리자가 구성한 임베딩 모델 하나를 제공하며 공급자 자격 증명을 자체적으로 보관하므로 `authorization`은 `NONE`입니다. 목록에 없는 모델로 Router를 만들면 `400`으로 실패합니다.

모델은 Router의 메모리 사용량도 결정합니다. Router의 벡터 인덱스는 대략 예시 수에 `dimensions`를 곱하고 4바이트를 곱한 값에 인덱스 그래프를 더한 크기를 차지합니다. [메모리 크기 정하기](https://redis.io/docs/latest/operate/iris/intent-router/self-managed/prerequisites/#size-memory)를 참고하세요.

## Router 만들기

이름과 `vectorSpace`로 Router를 만듭니다. 선택적 필드로 설명, `template`, 기본 `minScore`를 설정합니다.

=== "Python"

    ```python
    created = service.create_router(
        name="support-router",
        description="Routes support requests to tools and agents.",
        template="AGENT",
        min_score=0.7,
        vector_space={
            "provider": models[0].provider,
            "model": models[0].model,
            "dimensions": models[0].dimensions,
        },
    ).result
    router_id = created.router_id
    print(router_id, created.state, created.revision)
    ```

=== "TypeScript"

    ```typescript
    const [embedding] = models.items;
    if (!embedding?.dimensions) throw new Error("No embedding model is offered");
    const { result: created } = await service.createRouter({
      name: "support-router",
      description: "Routes support requests to tools and agents.",
      template: "AGENT",
      minScore: 0.7,
      vectorSpace: {
        provider: embedding.provider,
        model: embedding.model,
        dimensions: embedding.dimensions,
      },
    });
    const routerId = created.routerId;
    console.log(routerId, created.state, created.revision);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$SERVICE_API/routers" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_SERVICE_TOKEN" \
      -H 'Content-Type: application/json' \
      --data "$(jq '{
        name: "support-router",
        description: "Routes support requests to tools and agents.",
        template: "AGENT",
        minScore: 0.7,
        vectorSpace: (.items[0] | {provider, model, dimensions})
      }' models.json)" > router.json
    ROUTER_ID=$(jq -er .routerId router.json)
    jq -c '{routerId, state, revision}' router.json
    ```

=== "CLI"

    ```shell
    iris intent-router service create --name support-router \
      --description "Routes support requests to tools and agents." \
      --template agent --min-score 0.7 \
      --provider "$(jq -er '.items[0].provider' models.json)" \
      --model "$(jq -er '.items[0].model' models.json)" \
      --dimensions "$(jq -er '.items[0].dimensions' models.json)" \
      --wait | tee router.env
    ROUTER_ID=$(sed -n 's/^IRIS_INTENT_ROUTER_ID=//p' router.env)
    ```

`routerId`를 저장하세요. CLI는 이를 `IRIS_INTENT_ROUTER_ID`로 출력합니다. 새 Router는 데이터 플레인이 검색 인덱스를 구축하는 동안 `PROVISIONING`에서 시작합니다. 응답에는 언제 다시 확인할지 제안하는 `Retry-After` 헤더가 있습니다.

테넌트는 기본적으로 Router를 최대 128개까지 보관할 수 있습니다. Router 이름은 고유할 필요가 없으며, `routerId`가 Router를 식별합니다.

| 필드 | 의미 |
| ----- | ------- |
| `name` | 표시 이름이며 1~128자입니다. |
| `vectorSpace` | 임베딩 모델이며 `provider`, `model`, `dimensions`로 이루어집니다. 필수이며 변경할 수 없습니다. |
| `description` | Router의 용도이며 최대 1,024자입니다. |
| `template` | 사람과 도구를 위한 레이블로 `CUSTOM`, `MODEL`, `GUARDRAILS`, `AGENT` 중 하나입니다. 모든 템플릿은 같은 방식으로 서비스합니다. |
| `minScore` | Router의 최소 점수이며 0보다 크고 1 이하입니다. 기본값인 0.7을 사용하려면 생략하거나 `0`을 보내세요. |
| `databaseId` | Router의 인텐트, 예시, 인덱스를 보관하는 고객 데이터베이스입니다. 배포의 기본 데이터베이스를 사용하려면 생략하세요. 사용할 수 있는 데이터베이스는 관리자가 알려 주며, 배포에서 이를 필수로 요구할 수 있습니다. 만든 후에는 변경할 수 없습니다. |

생성을 안전하게 재시도하려면 `<client-id>:<hex SHA-256 of the request body>` 형식의 `Idempotency-Key` 헤더를 보내세요. 본문의 객체 키는 정렬하고 불필요한 공백은 없어야 합니다. 같은 키와 본문으로 재시도하면 24시간 동안 첫 응답이 `Idempotent-Replayed: true`와 함께 반환됩니다. 다른 본문에 키를 재사용하면 `422`로 실패합니다. 성공한 응답만 보관되므로, 실패한 후 재시도하면 생성이 다시 실행됩니다. 첫 요청이 아직 실행 중일 때 도착한 재시도는 `409`를 받습니다.

## Router가 준비될 때까지 기다리기

`PROVISIONING`을 벗어날 때까지 Router를 폴링합니다. 아직 `PROVISIONING`이거나 `FAILED`인 Router에 대한 데이터 요청은 `409`를 반환합니다. CLI에서는 `service create --wait`가 이미 `READY`를 기다렸으므로, 이 단계에서는 `service show`로 Router를 한 번 읽습니다.

=== "Python"

    ```python
    import time

    router = service.get_router(router_id=router_id).result
    while router.state == "PROVISIONING":
        time.sleep(1)
        router = service.get_router(router_id=router_id).result
    print(router.router_id, router.state, router.failure_reason)
    if router.state != "READY":
        raise SystemExit(1)
    ```

=== "TypeScript"

    ```typescript
    let router = (await service.getRouter(routerId)).result;
    while (router.state === "PROVISIONING") {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      router = (await service.getRouter(routerId)).result;
    }
    console.log(router.routerId, router.state, router.failureReason);
    if (router.state !== "READY") process.exit(1);
    ```

=== "cURL"

    ```shell
    until [ "$(curl --fail-with-body --silent --show-error \
      "$SERVICE_API/routers/$ROUTER_ID" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_SERVICE_TOKEN" | tee router.json | jq -r .state)" != "PROVISIONING" ]; do
      sleep 1
    done
    jq -c '{routerId, state, failureReason}' router.json
    jq -e '.state == "READY"' router.json > /dev/null
    ```

=== "CLI"

    ```shell
    iris --json intent-router service show "$ROUTER_ID" > router.json
    jq -c '{routerId, state, failureReason}' router.json
    jq -e '.state == "READY"' router.json > /dev/null
    ```

`FAILED` Router는 벡터 검색이 없는 데이터베이스와 같은 이유를 `failureReason`에 보고합니다. 배포의 프로비저닝 기한(기본 10분) 안에 준비되지 않은 Router도 실패합니다. 실패한 Router는 재개할 수 없습니다. 원인을 해결한 후 삭제하고 다시 만드세요.

## Router 나열하고 검사하기

배포의 Router를 나열하거나 ID로 하나를 읽습니다. 읽을 때마다 조건부 업데이트에 필요한 현재 `revision`이 반환됩니다. Router가 더 있으면 목록은 `nextCursor`를 반환합니다.

=== "Python"

    ```python
    for item in service.list_routers().result.items:
        print(item.router_id, item.name, item.state)
    ```

=== "TypeScript"

    ```typescript
    const { result: routers } = await service.listRouters();
    for (const item of routers.items) console.log(item.routerId, item.name, item.state);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$SERVICE_API/routers" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_SERVICE_TOKEN" \
      | jq -c '.items[] | {routerId, name, state}'
    ```

=== "CLI"

    ```shell
    iris intent-router service list
    ```

## Router 업데이트하기

Router의 이름, 설명, 템플릿 또는 기본 `minScore`를 병합 패치로 변경합니다. 생략한 필드는 변경되지 않고, `null` 설명은 설명을 지우며, `null` `minScore`는 기본값으로 재설정합니다. 임베딩 모델과 `databaseId`는 변경할 수 없습니다. 변경 사항은 데이터 플레인이 Router의 새 구성을 적용한 후에 반영되며, 보통 몇 초 안에 이루어집니다.

업데이트를 조건부로 만들려면 `expectedRevision`을 보내거나 리비전을 따옴표로 묶어 `If-Match` 헤더로 보내세요. Router를 읽은 후 Router가 변경되었으면 `412`로 실패합니다. `iris intent-router service update`는 `--expected-revision`을 전달하지 않는 한 현재 리비전을 읽어 대신 보냅니다.

=== "Python"

    ```python
    updated = service.update_router(
        router_id=router_id, min_score=0.75, expected_revision=router.revision
    ).result
    print(updated.router_id, updated.min_score, updated.revision)
    ```

=== "TypeScript"

    ```typescript
    const { result: updated } = await service.updateRouter(routerId, undefined, {
      minScore: 0.75,
      expectedRevision: router.revision,
    });
    console.log(updated.routerId, updated.minScore, updated.revision);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PATCH "$SERVICE_API/routers/$ROUTER_ID" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_SERVICE_TOKEN" \
      -H 'Content-Type: application/json' \
      --data "$(jq -n --arg rev "$(jq -er .revision router.json)" '{minScore: 0.75, expectedRevision: $rev}')" \
      | jq -c '{routerId, minScore, revision}'
    ```

=== "CLI"

    ```shell
    iris intent-router service update "$ROUTER_ID" --min-score 0.75 \
      --expected-revision "$(jq -er .revision router.json)"
    ```

## Router 일시 중단하고 재개하기

인텐트를 삭제하지 않고 서비스를 멈추려면 Router를 일시 중단하세요. 일시 중단된 동안 데이터 요청은 `423`을 반환합니다. 상태를 다시 `READY`로 설정하면 재개됩니다. CLI에서는 `service update ROUTER_ID --state suspended` 또는 `--state ready`를 실행합니다.

=== "Python"

    ```python
    for state in ("SUSPENDED", "READY"):
        changed = service.update_router(router_id=router_id, state=state).result
        print(changed.router_id, changed.state)
    ```

=== "TypeScript"

    ```typescript
    for (const state of ["SUSPENDED", "READY"] as const) {
      const { result: changed } = await service.updateRouter(routerId, undefined, { state });
      console.log(changed.routerId, changed.state);
    }
    ```

=== "cURL"

    ```shell
    for state in SUSPENDED READY; do
      curl --fail-with-body --silent --show-error \
        -X PATCH "$SERVICE_API/routers/$ROUTER_ID" \
        -H "Authorization: Bearer $IRIS_INTENT_ROUTER_SERVICE_TOKEN" \
        -H 'Content-Type: application/json' \
        --data "$(jq -n --arg state "$state" '{state: $state}')" | jq -c '{routerId, state}'
    done
    ```

=== "CLI"

    ```shell
    iris intent-router service update "$ROUTER_ID" --state suspended
    iris intent-router service update "$ROUTER_ID" --state ready
    ```

요청할 수 있는 상태는 `SUSPENDED`와 `READY`뿐이며, `READY` 또는 `SUSPENDED` Router만 이 상태들 사이에서 변경할 수 있습니다. 다른 변경은 모두 `409`로 실패합니다. 나머지 상태는 컨트롤 플레인이 설정합니다.

## Router 삭제하기

Router를 삭제하면 Router와 인텐트, 예시, 검색 인덱스가 영구적으로 제거됩니다. Router는 어떤 상태에서든 삭제할 수 있습니다. 에이전트 키는 컨트롤 플레인이 아니라 Identity Service에 있으므로, Router를 삭제해도 에이전트 키는 폐기되지 않습니다. 삭제된 Router를 가리키는 권한이 있는 키는 폐기할 때까지 Identity Service에 남아 있습니다. [에이전트 키 교체 또는 폐기하기](https://redis.io/docs/latest/operate/iris/intent-router/self-managed/api-examples/#rotate-or-revoke-agent-keys)에 나온 대로 Router를 삭제하기 전에 키를 폐기하세요.

=== "Python"

    ```python
    deleted = service.delete_router(router_id=router_id).result
    if deleted:
        print(deleted.router_id, deleted.state)
    ```

=== "TypeScript"

    ```typescript
    const deleted = (await service.deleteRouter(routerId))?.result;
    if (deleted) console.log(deleted.routerId, deleted.state);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X DELETE "$SERVICE_API/routers/$ROUTER_ID" \
      -H "Authorization: Bearer $IRIS_INTENT_ROUTER_SERVICE_TOKEN" | jq -c '{routerId, state}'
    ```

=== "CLI"

    ```shell
    iris intent-router service delete "$ROUTER_ID" --yes
    ```

삭제는 `DELETING` 상태의 Router와 함께 `202`를 반환하고, 데이터 플레인이 제거를 마칩니다. 삭제를 반복하면 제거가 진행되는 동안에는 `202`를, Router가 사라진 후에는 `204`를 반환하므로, 시간이 초과된 삭제를 반복할 수 있습니다.

## 에이전트 키 발급하기

컨트롤 플레인은 에이전트 키를 발급하지 않습니다. 플랫폼 팀이 Redis Iris Identity Service로 Router에 대한 권한과 함께 키를 발급합니다. CLI는 `iris intent-router service key ROUTER_ID --role write --write PATH`로 키를 발급하고, `iris identity keys`는 키를 나열하고, 교체하고, 폐기합니다. [Router와 에이전트 키 만들기](https://redis.io/docs/latest/operate/iris/intent-router/self-managed/api-examples/)를 참고하세요.

| 동작 | 허용하는 작업 |
| ------ | -------------- |
| `read` | 쿼리 일치, 인텐트와 예시 읽기, Router의 상태 확인. |
| `write` | 인텐트와 예시 만들기, 변경, 삭제, 그리고 Router 비우기. `read`를 포함합니다. |
| `full` | `write`를 포함합니다. 현재 `write`보다 더 많은 권한이 필요한 작업은 없습니다. |

어떤 에이전트 키 동작으로도 Router 자체를 만들거나 변경하거나 삭제할 수 없습니다. Router를 만들거나 변경하거나 삭제하려면 관리자 토큰이 필요합니다. 쿼리 분류만 하는 애플리케이션에는 `read` 키를 주세요. 큐레이션 도구나 작성 파이프라인에는 `write` 키를 주세요.

## 다음 단계

- [인텐트와 예시 관리하기](manage-intents.md)에서 Router의 인텐트를 작성합니다.
- [쿼리 일치시키기](match.md)에서 텍스트를 분류합니다.
