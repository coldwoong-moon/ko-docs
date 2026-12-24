<!-- 원문: https://docs.pytest.org/en/stable/how-to/plugins.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 플러그인을 설치하고 사용하는 방법

이 절에서는 서드파티 플러그인을 설치하고 사용하는 방법을 설명합니다. 플러그인을 직접 작성하려면 [플러그인 작성하기](writing_plugins.md#writing-plugins)를 참고하세요.

서드파티 플러그인은 `pip`으로 쉽게 설치할 수 있습니다.

```bash
pip install pytest-NAME
pip uninstall pytest-NAME
```

플러그인이 설치되어 있으면 `pytest`가 자동으로 찾아 통합하므로 따로 활성화할 필요가 없습니다.

다음은 인기 있는 플러그인 몇 가지에 짧은 설명을 붙인 목록입니다.

- [pytest-django](https://pypi.org/project/pytest-django): pytest 통합을 사용해 [django](https://docs.djangoproject.com/) 앱의 테스트를 작성합니다.
- [pytest-twisted](https://pypi.org/project/pytest-twisted): [twisted](https://twistedmatrix.com/) 앱의 테스트를 작성합니다. 리액터를 시작하고 테스트 함수의 deferred를 처리합니다.
- [pytest-cov](https://pypi.org/project/pytest-cov): 커버리지 보고. 분산 테스트와 호환됩니다
- [pytest-xdist](https://pypi.org/project/pytest-xdist): 테스트를 여러 CPU와 원격 호스트에 분산하고, 세그멘테이션 폴트가 발생해도 pytest가 살아남을 수 있는 boxed 모드로 실행하고, 파일이 변경되면 실패한 테스트를 자동으로 다시 실행하는 looponfailing 모드로 실행합니다.
- [pytest-instafail](https://pypi.org/project/pytest-instafail): 테스트가 실행되는 동안 실패를 보고합니다.
- [pytest-bdd](https://pypi.org/project/pytest-bdd): 행위 주도 테스트 방식으로 테스트를 작성합니다.
- [pytest-timeout](https://pypi.org/project/pytest-timeout): 함수 마크나 전역 정의를 바탕으로 테스트에 타임아웃을 적용합니다.
- [pytest-skip-slow](https://pypi.org/project/pytest-skip-slow): `@pytest.mark.slow`로 마크된 테스트를 기본적으로 건너뛰고 `--slow`를 사용하면 실행합니다.
- [pytest-pep8](https://pypi.org/project/pytest-pep8): PEP8 준수 검사를 활성화하는 `--pep8` 옵션입니다.
- [pytest-flakes](https://pypi.org/project/pytest-flakes): pyflakes로 소스 코드를 검사합니다.
- [allure-pytest](https://pypi.org/project/allure-pytest): [allure-framework](https://github.com/allure-framework/)를 통해 테스트 결과를 보고합니다.

여러 pytest 및 Python 버전에 대한 최신 테스트 상태가 담긴 전체 플러그인 목록은 [Pytest Plugin List](https://docs.pytest.org/en/stable/reference/plugin_list.html#plugin-list)를 방문하세요.

[pytest- pypi.org search](https://pypi.org/search/?q=pytest-)를 통해 더 많은 플러그인을 찾을 수도 있습니다.

## 테스트 모듈이나 conftest 파일에서 플러그인 요구/로드하기

[`pytest_plugins`](../reference/reference.md#globalvar-pytest_plugins)를 사용해 테스트 모듈이나 conftest 파일에서 플러그인을 요구할 수 있습니다.

```python
pytest_plugins = ("myapp.testsupport.myplugin",)
```

테스트 모듈이나 conftest 플러그인이 로드될 때 지정한 플러그인도 함께 로드됩니다.

참고

루트가 아닌 `conftest.py` 파일에서 `pytest_plugins` 변수로 플러그인을 요구하는 방식은 사용 중단되었습니다. 플러그인 작성하기 절의 [전체 설명](writing_plugins.md#requiring-plugins-in-non-root-conftests)을 참고하세요.

참고

`pytest_plugins`라는 이름은 예약되어 있으므로 사용자 지정 플러그인 모듈의 이름으로 사용해서는 안 됩니다.

## 활성화된 플러그인 알아보기

환경에서 어떤 플러그인이 활성화되어 있는지 알아보려면 다음과 같이 입력합니다.

```bash
pytest --trace-config
```

그러면 활성화된 플러그인과 그 이름을 보여 주는 확장된 테스트 헤더가 표시됩니다. 로컬 플러그인, 즉 [conftest.py](writing_plugins.md#conftest-py-plugins) 파일이 로드될 때도 출력합니다.

## 이름으로 플러그인 비활성화/등록 해제하기

플러그인이 로드되지 않게 하거나 등록을 해제할 수 있습니다.

```bash
pytest -p no:NAME
```

이렇게 하면 이후 그 이름의 플러그인을 활성화하거나 로드하려는 시도는 모두 동작하지 않습니다.

프로젝트에서 플러그인을 무조건 비활성화하려면 설정 파일에 다음 옵션을 추가하면 됩니다.

tomlini

```toml
[pytest]
addopts = ["-p", "no:NAME"]
```

```ini
[pytest]
addopts = -p no:NAME
```

또는 특정 환경(예: CI 서버)에서만 비활성화하려면 `PYTEST_ADDOPTS` 환경 변수를 `-p no:name`으로 설정하면 됩니다.

플러그인의 이름을 얻는 방법은 [활성화된 플러그인 알아보기](#findpluginname)를 참고하세요.

## 플러그인 자동 로드 비활성화하기

플러그인이 자동으로 로드되지 않게 하려면, [`-p`](../reference/reference.md#cmdoption-p)나 [`PYTEST_PLUGINS`](../reference/reference.md#envvar-PYTEST_PLUGINS)로 각 플러그인을 직접 지정하는 대신 [`--disable-plugin-autoload`](../reference/reference.md#cmdoption-disable-plugin-autoload)나 [`PYTEST_DISABLE_PLUGIN_AUTOLOAD`](../reference/reference.md#envvar-PYTEST_DISABLE_PLUGIN_AUTOLOAD)를 사용할 수 있습니다.

```bash
export PYTEST_DISABLE_PLUGIN_AUTOLOAD=1
export PYTEST_PLUGINS=NAME,NAME2
pytest
```

```bash
pytest --disable-plugin-autoload -p NAME -p NAME2
```

tomlini

```toml
[pytest]
addopts = ["--disable-plugin-autoload", "-p", "NAME", "-p", "NAME2"]
```

```ini
[pytest]
addopts =
    --disable-plugin-autoload
    -p NAME
    -p NAME2
```

버전 8.4에 추가: [`--disable-plugin-autoload`](../reference/reference.md#cmdoption-disable-plugin-autoload) 명령줄 플래그.

참고

[`-p`](../reference/reference.md#cmdoption-p)와 [`PYTEST_PLUGINS`](../reference/reference.md#envvar-PYTEST_PLUGINS)는 모두 어떤 플러그인을 로드할지 명시적으로 제어하는 방법이지만 용도가 조금 다릅니다.

- [`-p`](../reference/reference.md#cmdoption-p)는 특정 pytest 호출에서 이름이나 엔트리 포인트로 플러그인을 로드하며(`-p no:<name>`으로 비활성화할 수도 있습니다), 시작 과정의 이른 시점에 처리됩니다.
- [`PYTEST_PLUGINS`](../reference/reference.md#envvar-PYTEST_PLUGINS)는 시작할 때 플러그인으로 로드하고 등록할 Python 모듈이나 플러그인 엔트리 포인트 이름을 쉼표로 구분한 목록입니다. 이 메커니즘은 플러그인을 테스트하는 경우처럼 테스트 스위트에서 흔히 사용합니다.

플러그인 로드를 명시적으로 제어할 때(특히 [`PYTEST_DISABLE_PLUGIN_AUTOLOAD`](../reference/reference.md#envvar-PYTEST_DISABLE_PLUGIN_AUTOLOAD)나 [`--disable-plugin-autoload`](../reference/reference.md#cmdoption-disable-plugin-autoload)를 사용할 때)는 같은 플러그인을 여러 메커니즘으로 지정하지 않도록 하세요. 같은 플러그인을 두 번 이상 등록하면 플러그인 등록 중에 오류가 발생할 수 있습니다.

예제:

```bash
# Disable auto-loading and load only specific plugins for this invocation
PYTEST_DISABLE_PLUGIN_AUTOLOAD=1 pytest -p xdist
```

```bash
# Disable auto-loading and load plugin modules during startup
PYTEST_DISABLE_PLUGIN_AUTOLOAD=1 PYTEST_PLUGINS=mymodule.plugin,xdist pytest
```
