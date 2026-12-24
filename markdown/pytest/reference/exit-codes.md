<!-- 원문: https://docs.pytest.org/en/stable/reference/exit-codes.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 종료 코드

`pytest`를 실행하면 일곱 가지 종료 코드가 나올 수 있습니다.

**종료 코드 0:**
  모든 테스트가 수집되고 성공적으로 통과했습니다

**종료 코드 1:**
  테스트가 수집되고 실행되었지만 일부 테스트가 실패했습니다

**종료 코드 2:**
  사용자가 테스트 실행을 중단했습니다

**종료 코드 3:**
  테스트를 실행하는 동안 내부 오류가 발생했거나, 플러그인을 임포트하는 동안 예외가 발생했습니다

**종료 코드 4:**
  pytest 명령줄 사용 오류입니다. 플러그인을 찾을 수 없거나 `conftest.py` 임포트에 실패한 경우도 포함됩니다

**종료 코드 5:**
  수집된 테스트가 없습니다

**종료 코드 6:**
  최대 경고 수를 넘었습니다([`--max-warnings`](reference.md#cmdoption-max-warnings) 참고)

종료 코드는 [`pytest.ExitCode`](reference.md#pytest.ExitCode "pytest.ExitCode") 열거형으로 표현됩니다. 종료 코드는 공개 API의 일부이므로 다음과 같이 직접 임포트해 접근할 수 있습니다.

```python
from pytest import ExitCode
```

참고

일부 상황, 특히 테스트가 수집되지 않았을 때의 종료 코드를 사용자 지정하고 싶다면 [pytest-custom_exit_code](https://github.com/yashtodi94/pytest-custom_exit_code) 플러그인 사용을 고려해 보세요.
