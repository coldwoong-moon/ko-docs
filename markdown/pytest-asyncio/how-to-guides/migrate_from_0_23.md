<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/migrate_from_0_23.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# pytest-asyncio v0.23에서 마이그레이션하는 방법

다음 단계는 테스트 스위트에 *event_loop* 픽스처를 다시 구현한 코드가 없고, 이 픽스처를 명시적으로 요청하는 코드도 없다고 가정합니다. 그렇지 않다면 [pytest-asyncio v0.21 마이그레이션 안내](migrate_from_0_21.md#how-to-guides-migrate-from-0-21)를 따르세요.

1. `@pytest.fixture(scope="…")`와 `@pytest_asyncio.fixture(scope="…")`를 *loop_scope*와 *scope*가 같도록 `@pytest_asyncio.fixture(loop_scope="…", scope="…")`로 바꿔 비동기 픽스처의 *loop_scope*를 명시적으로 설정합니다. auto 모드를 사용한다면 *pytest_asyncio* 임포트가 빠져 생기는 임포트 오류를 모두 해결합니다. 비동기 픽스처가 모두 같은 *loop_scope*를 사용한다면 대신 *asyncio_default_fixture_loop_scope* 설정 옵션을 그 루프 스코프로 설정해도 됩니다.
2. *asyncio_default_fixture_loop_scope*를 설정하지 않았다면 *function*으로 설정해, 이 설정 옵션이 설정되지 않았다는 사용 중단 경고를 해결합니다.
3. *asyncio* 마커의 *scope* 인수에 대한 사용 중단 경고를 해결하기 위해 `pytest.mark.asyncio(scope="…")`를 모두 `pytest.mark.asyncio(loop_scope="…")`로 바꿉니다.
