<!-- 원문: https://hypothesis.readthedocs.io/en/latest/packaging.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 패키징 지침

배포판 등의 패키지 관리자가 Hypothesis를 패키징하려는 경우가 많습니다. 다음은 이에 관한 지침입니다.

가장 중요한 지침은 이것입니다. Hypothesis의 릴리스 일정을 따라갈 준비가 되어 있지 않다면 하지 마세요. 사용자에게 오히려 폐를 끼치게 됩니다.

Hypothesis의 릴리스 일정은 매우 잦습니다. 일주일에 여러 번 새 버전을 릴리스하는 일도 흔합니다.

이 일정을 따라갈 준비가 *되어 있다면* 이 문서의 나머지 부분이 유용할 것입니다.

## 릴리스 tarball

[GitHub 릴리스 페이지](https://github.com/HypothesisWorks/hypothesis/releases)에서 받을 수 있습니다. PyPI의 tarball은 [pip](https://pypi.org/project/pip/) 같은 Python 도구로 설치하기 위한 것이므로 완전한 릴리스로 여겨서는 안 됩니다. 여기에 파일을 더 포함해 달라는 요청은 받아들이지 않습니다. 파일이 없는 것은 버그가 아닙니다.

## 의존성

### Python 버전

Hypothesis는 다양한 Python 버전에서 동작하도록 설계되었습니다. [업스트림에서 지원하는 모든 CPython 버전](https://devguide.python.org/#status-of-python-branches)을 지원합니다. Python 3용 PyPy의 최신 버전도 지원합니다.

### 기타 Python 라이브러리

Hypothesis에는 다음 라이브러리에 대한 *필수* 의존성이 있습니다.

- [sortedcontainers](https://pypi.org/project/sortedcontainers/)

Hypothesis에는 다음 라이브러리에 대한 *선택적* 의존성이 있습니다.

```python
[project.optional-dependencies]
cli = ["click>=7.0", "black>=20.8b0", "rich>=9.0.0"]
codemods = ["libcst>=0.3.16"]
ghostwriter = ["black>=20.8b0"]
pytz = ["pytz>=2014.1"]
dateutil = ["python-dateutil>=1.4"]
lark = ["lark>=0.10.1"]  # probably still works with old `lark-parser` too
numpy = ["numpy>=1.23.2"]  # oldest with wheels for non-EOL Python (for now)
pandas = ["pandas>=1.5"]
pytest = ["pytest>=4.6"]
dpcontracts = ["dpcontracts>=0.4"]
redis = ["redis>=3.0.0"]
crosshair = ["hypothesis-crosshair>=0.0.33", "crosshair-tool>=0.0.116"]
# zoneinfo is an odd one: every dependency is platform-conditional.
zoneinfo = ["tzdata>=2026.6; sys_platform == 'win32' or sys_platform == 'emscripten'"]
# We only support Django versions with upstream support - see
# https://www.djangoproject.com/download/#supported-versions
django = ["django>=5.2", "hypothesis[zoneinfo]"]
watchdog = ["watchdog>=4.0.0"]
fuzz = [
    "black>=23.3.0",
    "click>=7.0",
    "hypercorn>=0.14.0",
    "libcst>=1.0.0",
    "psutil>=3.0.0",
    "pytest>=7.0.0",
    "rich>=9.0.0",
    "starlette>=0.16.0",
    "trio>=0.22.1",
    "watchdog>=4.0.0",
]
```

Hypothesis를 일반적인 방법으로 설치하면, 관련 라이브러리가 설치되어 있을 때 이런 기능을 사용할 수 있게 됩니다.

특히 [pytest](https://pypi.org/project/pytest/)의 경우, Hypothesis 플러그인은 업스트림 지원이 끝난 지 꽤 된 pytest 버전도 지원합니다. 그보다 더 오래된 pytest 버전에서도 Hypothesis 테스트를 실행할 수는 있지만, 자동 마크와 유용한 사용 경고, 테스트별 통계를 제공하는 플러그인은 사용할 수 없습니다.

## Hypothesis 테스트하기

패키징 과정에서 Hypothesis를 테스트하려면 Hypothesis가 자체 테스트를 실행하는 데 쓰는 메커니즘은 사용하지 않는 편이 좋습니다. 여러 Python 버전을 설치하고 테스트하는 로직이 많이 들어 있기 때문입니다.

테스트는 비교적 최신 도구로 실행해야 합니다. 자세한 내용은 [tree/master/requirements/](https://github.com/HypothesisWorks/hypothesis/tree/master/requirements/) 디렉터리를 확인하세요.

테스트의 구성은 [hypothesis/tests/README.rst](https://github.com/HypothesisWorks/hypothesis/blob/master/hypothesis/tests/README.rst)에 설명되어 있습니다.

## 예

- [arch linux](https://archlinux.org/packages/?name=python-hypothesis)
- [fedora](https://src.fedoraproject.org/rpms/python-hypothesis)
- [gentoo](https://packages.gentoo.org/packages/dev-python/hypothesis)
