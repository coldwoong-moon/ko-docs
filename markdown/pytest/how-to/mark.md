<!-- 원문: https://docs.pytest.org/en/stable/how-to/mark.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 테스트 함수에 어트리뷰트를 마크하는 방법

`pytest.mark` 헬퍼를 사용하면 테스트 함수에 메타데이터를 쉽게 설정할 수 있습니다. 내장 마커의 전체 목록은 [API 레퍼런스](../reference/reference.md#marks-ref)에 있습니다. 또는 CLI 명령 `pytest --markers`로 내장 마커와 사용자 지정 마커를 포함한 모든 마커를 나열할 수 있습니다.

내장 마커 중 일부는 다음과 같습니다.

- [usefixtures](fixtures.md#usefixtures) - 테스트 함수나 클래스에서 픽스처를 사용합니다
- [filterwarnings](capture-warnings.md#filterwarnings) - 테스트 함수의 특정 경고를 필터링합니다
- [skip](skipping.md#skip) - 테스트 함수를 항상 건너뜁니다
- [skipif](skipping.md#skipif) - 특정 조건이 충족되면 테스트 함수를 건너뜁니다
- [xfail](skipping.md#xfail) - 특정 조건이 충족되면 “예상된 실패” 결과를 냅니다
- [parametrize](parametrize.md#parametrizemark) - 같은 테스트 함수를 여러 번 호출합니다.

사용자 지정 마커를 만들거나 테스트 클래스나 모듈 전체에 마커를 적용하는 일은 쉽습니다. 이런 마커는 플러그인에서 사용할 수 있으며, 명령줄에서 [`-m`](../reference/reference.md#cmdoption-m) 옵션으로 [테스트를 선택](../example/markers.md#mark-run)하는 데도 흔히 사용합니다.

문서 역할도 하는 예제는 [사용자 지정 마커 다루기](../example/markers.md#mark-examples)를 참고하세요.

참고

마크는 테스트에만 적용할 수 있으며 [픽스처](../reference/fixtures.md#fixtures)에는 아무 효과가 없습니다.

## 마크 등록하기

설정 파일에 다음과 같이 사용자 지정 마크를 등록할 수 있습니다.

tomlini

```toml
[pytest]
markers = [
    "slow: marks tests as slow (deselect with '-m \"not slow\"')",
    "serial",
]
```

```ini
[pytest]
markers =
    slow: marks tests as slow (deselect with '-m "not slow"')
    serial
```

마크 이름 뒤 `:` 다음에 오는 모든 내용은 선택적인 설명입니다.

또는 [pytest_configure](../reference/reference.md#initialization-hooks) 훅에서 새 마커를 프로그래밍 방식으로 등록할 수도 있습니다.

```python
def pytest_configure(config):
    config.addinivalue_line(
        "markers", "env(name): mark test to run only on named environment"
    )
```

등록된 마크는 pytest의 도움말에 나타나고 경고를 내지 않습니다(다음 절 참고). 서드파티 플러그인은 항상 [마커를 등록](writing_plugins.md#registering-markers)하는 것이 좋습니다.

## 알 수 없는 마크에 오류 발생시키기

`@pytest.mark.name_of_the_mark` 데코레이터로 적용한 등록되지 않은 마크는 이름을 잘못 입력해 의외의 동작이 조용히 일어나는 일을 막기 위해 항상 경고를 냅니다. 앞 절에서 설명한 것처럼 설정 파일에 등록하거나 사용자 지정 `pytest_configure` 훅을 사용하면 사용자 지정 마크에 대한 경고를 끌 수 있습니다.

[`strict_markers`](../reference/reference.md#confval-strict_markers) 설정 옵션을 설정하면 `@pytest.mark.name_of_the_mark` 데코레이터로 적용한 알 수 없는 마크는 모두 오류를 일으킵니다. 설정에서 [`strict_markers`](../reference/reference.md#confval-strict_markers)를 설정해 프로젝트에 이 검증을 강제할 수 있습니다.

tomlini

```toml
[pytest]
addopts = ["--strict-markers"]
markers = [
    "slow: marks tests as slow (deselect with '-m \"not slow\"')",
    "serial",
]
```

```ini
[pytest]
strict_markers = true
markers =
    slow: marks tests as slow (deselect with '-m "not slow"')
    serial
```
