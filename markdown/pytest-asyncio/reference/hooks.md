<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/reference/hooks.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 훅

## `pytest_asyncio_loop_factories`

이 훅은 현재 테스트 항목에 대해 팩토리 이름 문자열을 이벤트 루프 팩토리 콜러블에 대응시키는 매핑을 반환합니다.

기본적으로 각 pytest-asyncio 테스트는 설정된 팩토리마다 한 번씩 실행됩니다. 다른 비동기 플러그인이 관리하는 테스트는 영향을 받지 않습니다. 동기 테스트는 매개변수화되지 않습니다. 각 이벤트 루프 인스턴스가 얼마나 오래 유지되는지는 여전히 설정된 루프 스코프가 결정합니다.

팩토리는 필수 매개변수가 없는 콜러블이어야 하며 `asyncio.AbstractEventLoop` 인스턴스를 반환해야 합니다. 최종적으로 적용되는 훅 결과는 비어 있지 않은 문자열 이름을 콜러블에 대응시키는, 비어 있지 않은 매핑이어야 합니다.

`pytest_asyncio_loop_factories` 구현이 여러 개 있으면 pytest-asyncio는 pytest의 훅 디스패치 순서에서 `None`이 아닌 첫 번째 결과를 사용합니다.

훅을 정의하면 비동기 테스트는 `pytest.metafunc.parametrize`를 통해 매개변수화되고 매핑의 키가 테스트 ID로 사용됩니다. 예를 들어 이벤트 루프 팩토리 키가 `foo`인 `test_example` 테스트는 테스트 출력에 `test_example[foo]`로 나타납니다.
