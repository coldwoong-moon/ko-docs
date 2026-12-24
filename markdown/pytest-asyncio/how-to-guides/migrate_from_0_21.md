<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/migrate_from_0_21.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# pytest-asyncio v0.21에서 마이그레이션하는 방법

1. 테스트 스위트에서 *event_loop* 픽스처를 다시 구현했다면, 그 구현이 새 asyncio 이벤트 루프를 만들고, yield하고, 닫는 일 외에는 아무것도 하지 않는지 확인합니다.
2. *event_loop* 픽스처를 요청하는 모든 동기 테스트 케이스를 비동기 테스트 케이스로 바꿉니다.
3. *event_loop* 픽스처를 요청하는 모든 동기 픽스처를 비동기 픽스처로 바꿉니다.
4. 모든 비동기 테스트 케이스에서 *event_loop* 인수를 제거하고 대신 `event_loop = asyncio.get_running_loop()`를 사용합니다.
5. 모든 비동기 픽스처에서 *event_loop* 인수를 제거하고 대신 `event_loop = asyncio.get_running_loop()`를 사용합니다.

테스트 스위트에서 다시 구현한 *event_loop* 픽스처를 가장 깊이 중첩된 것부터 하나씩 살펴보며 픽스처 스코프를 적어 둡니다.

1. 다시 구현한 *event_loop* 픽스처의 영향을 받는 모든 테스트와 픽스처에 대해, 비동기 테스트와 픽스처의 *loop_scope*가 *event_loop* 픽스처의 스코프와 일치하도록 설정합니다. 비동기 테스트에는 `pytest.mark.asyncio(loop_scope="…")` 마커를, 비동기 픽스처에는 `@pytest_asyncio.fixture(loop_scope="…")`를 사용해 테스트와 픽스처마다 개별적으로 설정할 수 있습니다. 또는 [asyncio_default_fixture_loop_scope](../reference/configuration.md#configuration-asyncio-default-fixture-loop-scope) 설정 옵션으로 픽스처의 기본 루프 스코프를 설정할 수도 있습니다. 모든 테스트에 같은 *asyncio* 마커를 붙여 같은 루프 스코프를 공유하게 하는 코드 조각은 이 문서의 사용법 안내 절에 있습니다. 테스트 스위트가 얼마나 균일한지에 따라 명시적인 데코레이터와 기본 설정을 섞어 쓰는 편이 나을 수 있습니다.
2. 다시 구현한 *event_loop* 픽스처를 제거합니다.

아직 *asyncio_default_fixture_loop_scope* 설정 옵션을 설정하지 않았다면 *function*으로 설정해 사용 중단 경고가 나오지 않게 합니다.
