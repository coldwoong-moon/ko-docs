<!-- 원문: https://docs.pytest.org/en/stable/index.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

**다가오는 공개 교육과 행사**

- [pytest 개발 스프린트](https://github.com/pytest-dev/sprint), **7월 20일~24일**, Klaus(오스트리아), 6월 15일까지 신청 가능
- [Professional Testing with Python](https://python-academy.com/courses/python_course_testing.html), [Python Academy](https://www.python-academy.com/) 주관(3일 심화 교육), **2027년 3월 9일~11일**, Leipzig(독일)/원격

[이전 강연과 블로그 글](https://docs.pytest.org/en/stable/talks.html)도 참고하세요

# pytest: 더 나은 프로그램을 작성하도록 도와줍니다

`pytest` 프레임워크를 사용하면 작고 읽기 쉬운 테스트를 쉽게 작성할 수 있으며, 애플리케이션과 라이브러리의 복잡한 기능 테스트를 지원하도록 확장할 수 있습니다.

**PyPI 패키지 이름**: [pytest](https://pypi.org/project/pytest)

## 간단한 예제

```python
# content of test_sample.py
def inc(x):
    return x + 1

def test_answer():
    assert inc(3) == 5
```

실행하려면 다음과 같이 합니다.

```pytest
$ pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 1 item

test_sample.py F                                                     [100%]

================================= FAILURES =================================
_______________________________ test_answer ________________________________

    def test_answer():
>       assert inc(3) == 5
E       assert 4 == 5
E        +  where 4 = inc(3)

test_sample.py:6: AssertionError
========================= short test summary info ==========================
FAILED test_sample.py::test_answer - assert 4 == 5
============================ 1 failed in 0.12s =============================
```

`pytest`의 자세한 assertion 검사 기능 덕분에 일반 `assert` 문만 사용합니다. pytest 사용법에 대한 기본적인 소개는 [시작하기](getting-started.md#getstarted)를 참고하세요.

## 기능

- 실패한 [assert 문](how-to/assert.md#assert)에 대한 자세한 정보(`self.assert*` 이름을 외울 필요가 없습니다)
- 테스트 모듈과 함수의 [자동 탐색](explanation/goodpractices.md#test-discovery)
- 작은 테스트 자원이나 매개변수화된 수명이 긴 테스트 자원을 관리하는 [모듈식 픽스처](reference/fixtures.md#fixture)
- (trial을 포함한) [unittest](how-to/unittest.md#unittest) 테스트 스위트를 별도 설정 없이 실행
- Python 3.10+ 또는 PyPy 3
- 1300개가 넘는 [외부 플러그인](https://docs.pytest.org/en/stable/reference/plugin_list.html#plugin-list)과 활발한 커뮤니티를 갖춘 풍부한 플러그인 아키텍처

## 문서

- [시작하기](getting-started.md#get-started) - pytest를 설치하고 단 20분 만에 기본을 익힙니다
- [사용법 안내](how-to/index.md#how-to) - 매우 다양한 사용 사례와 필요를 다루는 단계별 안내
- [레퍼런스 안내](reference/index.md#reference) - 전체 pytest API 레퍼런스, 플러그인 목록 등을 포함합니다
- [설명](explanation/index.md#explanation) - 배경, 핵심 주제에 대한 논의, 더 높은 수준의 질문에 대한 답변

## 버그/요청

버그를 제출하거나 기능을 요청하려면 [GitHub 이슈 트래커](https://github.com/pytest-dev/pytest/issues)를 사용하세요.

## pytest 지원하기

[Open Collective](https://opencollective.com)는 개방적이고 투명한 커뮤니티를 위한 온라인 모금 플랫폼입니다. 자금을 모으고 재정을 완전히 투명하게 공유하는 도구를 제공합니다.

프로젝트에 직접 일회성 또는 월간 기부를 하려는 개인과 회사가 선택하는 플랫폼입니다.

자세한 내용은 [pytest collective](https://opencollective.com/pytest)를 참고하세요.

## 기업을 위한 pytest

Tidelift 구독의 일부로 제공됩니다.

pytest와 수천 개의 다른 패키지의 메인테이너는 Tidelift와 협력해, 애플리케이션을 만드는 데 사용하는 오픈 소스 의존성에 대한 상용 지원과 유지보수를 제공합니다. 사용하는 바로 그 의존성의 메인테이너에게 비용을 지불하면서 시간을 절약하고, 위험을 줄이고, 코드 건전성을 높이세요.

[Learn more.](https://tidelift.com/subscription/pkg/pypi-pytest?utm_source=pypi-pytest&utm_medium=referral&utm_campaign=enterprise&utm_term=repo)

### 보안

보안 취약점이라고 생각되는 문제를 발견했다면 이슈를 만들지 말고 [새 보안 권고](https://github.com/pytest-dev/pytest/security/advisories/new)를 통해 신고해 주세요.
