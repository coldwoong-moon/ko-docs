<!-- 원문: https://pip.pypa.io/en/stable/user_guide.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 안내서

## pip 실행하기

Pip은 명령줄 프로그램입니다. pip을 설치하면 시스템에 `pip` 명령이 추가되며, 명령 프롬프트에서 다음과 같이 실행할 수 있습니다.

Unix/macOSWindows

```shell
python -m pip <pip arguments>
```

`python -m pip`은 python으로 지정한 Python 인터프리터를 사용하여 pip을 실행합니다. 따라서 `/usr/bin/python3.7 -m pip`은 `/usr/bin/python3.7`에 있는 인터프리터용 pip을 실행한다는 의미입니다.

```shell
py -m pip <pip arguments>
```

`py -m pip`은 설치된 최신 Python 인터프리터를 사용하여 pip을 실행합니다. 자세한 내용은 [Python Windows 런처](https://docs.python.org/3/using/windows.html#launcher) 문서를 읽어 보세요.

## 패키지 설치하기

Pip은 [PyPI](https://pypi.org/), 버전 관리 시스템, 로컬 프로젝트에서 설치하거나 배포 파일에서 직접 설치하는 것을 지원합니다.

가장 일반적인 시나리오는 [요구 사항 지정자](reference/requirement-specifiers.md#requirement-specifiers)를 사용하여 [PyPI](https://pypi.org/)에서 설치하는 것입니다

Unix/macOSWindows

```shell
python -m pip install SomePackage            # latest version
python -m pip install SomePackage==1.0.4     # specific version
python -m pip install 'SomePackage>=1.0.4'     # minimum version
```

```shell
py -m pip install SomePackage            # latest version
py -m pip install SomePackage==1.0.4     # specific version
py -m pip install 'SomePackage>=1.0.4'   # minimum version
```

자세한 내용과 예시는 [pip install](cli/pip_install.md#pip-install) 레퍼런스를 참고하세요.

기본 인증 자격 증명

이 내용은 이제 [인증](topics/authentication.md)에서 다룹니다.

netrc 지원

이 내용은 이제 [인증](topics/authentication.md)에서 다룹니다.

키링 지원

이 내용은 이제 [인증](topics/authentication.md)에서 다룹니다.

## 프록시 서버 사용하기

[PyPI](https://pypi.org/)에서 패키지를 설치할 때 pip은 인터넷 접근이 필요하며, 많은 기업 환경에서는 아웃바운드 HTTP 프록시 서버가 필요합니다.

Pip은 다음과 같은 여러 방법으로 프록시 서버를 통해 연결하도록 구성할 수 있습니다.

- `--proxy` 명령줄 옵션을 사용하여 `scheme://[user:passwd@]proxy.server:port` 형식으로 프록시를 지정합니다
- [구성 파일](topics/configuration.md#config-file)에서 `proxy`를 사용합니다
- 표준 환경 변수 `http_proxy`, `https_proxy`, `no_proxy`를 설정합니다.
- `--no-proxy-env` 명령줄 옵션을 사용하여 해당 환경 변수로 설정된 프록시를 무시합니다(명시적인 `--proxy`는 여전히 사용됩니다).
- 환경 변수 `PIP_USER_AGENT_USER_DATA`를 사용하여 pip의 요청에 쓰이는 user-agent 변수에 JSON으로 인코딩된 문자열을 포함합니다.

## 요구 사항 파일

“요구 사항 파일”은 다음과 같이 [pip install](cli/pip_install.md#pip-install)을 사용하여 설치할 항목 목록을 담은 파일입니다.

Unix/macOSWindows

```shell
python -m pip install -r requirements.txt
```

```shell
py -m pip install -r requirements.txt
```

파일 형식에 대한 자세한 내용은 [요구 사항 파일 형식](reference/requirements-file-format.md#requirements-file-format)에 있습니다.

논리적으로 요구 사항 파일은 [pip install](cli/pip_install.md#pip-install) 인자의 목록을 파일에 넣은 것일 뿐입니다. pip이 파일의 항목을 특정 순서로 설치할 것이라고 기대해서는 안 됩니다.

요구 사항 파일은 로컬 파일 외에 <http://example.com/requirements.txt> 처럼 URL을 통해서도 제공할 수 있으므로, 중앙 위치에 저장하고 제공할 수 있습니다.

실제로 요구 사항 파일은 일반적으로 네 가지 용도로 사용됩니다.

1. 요구 사항 파일은 [반복 가능한 설치](topics/repeatable-installs.md)를 달성하기 위해 [pip freeze](cli/pip_freeze.md#pip-freeze)의 결과를 담는 데 사용됩니다. 이 경우 요구 사항 파일에는 `pip freeze`를 실행했을 때 설치되어 있던 모든 것의 고정된 버전이 들어 있습니다.

   Unix/macOSWindows

   ```shell
   python -m pip freeze > requirements.txt
   python -m pip install -r requirements.txt
   ```

   ```shell
   py -m pip freeze > requirements.txt
   py -m pip install -r requirements.txt
   ```
2. 요구 사항 파일은 pip이 의존성을 제대로 해결하도록 강제하는 데 사용됩니다. pip 20.2 이하에는 [진정한 의존성 해결 기능이 없으며](https://github.com/pypa/pip/issues/988), 대신 프로젝트에 대해 처음 발견한 명세를 그대로 사용합니다. 예를 들어 `pkg1`에 `pkg3>=1.0`이 필요하고 `pkg2`에 `pkg3>=1.0,<=2.0`이 필요한데 `pkg1`이 먼저 해결되면, pip은 `pkg3>=1.0`만 사용하므로 `pkg2`의 요구와 충돌하는 `pkg3` 버전을 설치하게 되기 쉽습니다. 이 문제를 해결하려면 `pkg3>=1.0,<=2.0`(즉, 올바른 명세)을 다른 최상위 요구 사항과 함께 요구 사항 파일에 직접 넣으면 됩니다. 다음과 같습니다:

   ```python
   pkg1
   pkg2
   pkg3>=1.0,<=2.0
   ```
3. 요구 사항 파일은 pip이 하위 의존성의 대체 버전을 설치하도록 강제하는 데 사용됩니다. 예를 들어 요구 사항 파일의 `ProjectA`에 `ProjectB`가 필요한데 최신 버전(v1.3)에 버그가 있다고 합시다. 다음과 같이 pip이 이전 버전을 받아들이도록 강제할 수 있습니다:

   ```python
   ProjectA
   ProjectB<1.3
   ```
4. 요구 사항 파일은 의존성을 버전 관리 시스템에 있는 로컬 패치로 재정의하는 데 사용됩니다. 예를 들어 PyPI의 의존성 `SomeDependency`에 버그가 있고 업스트림 수정을 기다릴 수 없다고 합시다. 소스를 복제/복사하고 수정한 다음 `sometag` 태그를 붙여 VCS에 넣을 수 있습니다. 요구 사항 파일에서는 다음과 같은 줄로 참조합니다:

   ```python
   SomeDependency @ git+https://myvcs.com/some_dependency@sometag
   ```

   `SomeDependency`가 이전에 요구 사항 파일의 최상위 요구 사항이었다면 그 줄을 새 줄로 **교체**합니다. `SomeDependency`가 하위 의존성이라면 새 줄을 **추가**합니다.

pip은 프로젝트에 포함된 `requirements.txt` 파일을 찾는 것이 아니라 (보통 `pyproject.toml`이나 `setup.py`에 있는) 프로젝트 메타데이터를 사용하여 패키지 의존성을 판단한다는 점을 분명히 하는 것이 중요합니다.

함께 보기:

- [요구 사항 파일 형식](reference/requirements-file-format.md#requirements-file-format)
- [pip freeze](cli/pip_freeze.md#pip-freeze)
- [“setup.py vs requirements.txt” (an article by Donald Stufft)](https://caremad.io/2013/07/setup-vs-requirement/)

## 제약 파일

제약 파일은 요구 사항의 설치 여부가 아니라 어떤 버전을 설치할지만 제어하는 요구 사항 파일입니다. 구문과 내용은 [요구 사항 파일](#requirements-files)의 부분 집합이며, 몇 가지 구문은 허용되지 않습니다. 제약에는 이름이 있어야 하고, 편집 가능할 수 없으며, extras를 지정할 수 없습니다. 의미 면에서는 한 가지 핵심적인 차이가 있습니다. 제약 파일에 패키지를 포함해도 그 패키지의 설치가 시작되지 않습니다.

제약 파일은 다음과 같이 사용합니다.

Unix/macOSWindows

```shell
python -m pip install -c constraints.txt
```

```shell
py -m pip install -c constraints.txt
```

제약 파일은 무엇을 설치하고 싶은지 정확히 모를 때 요구 사항 파일과 똑같은 이유로 사용됩니다. 예를 들어 “helloworld” 패키지가 자신의 환경에서 작동하지 않아 로컬에서 패치한 버전이 있다고 합시다. 설치하는 것 중 일부는 “helloworld”에 의존하고 일부는 그렇지 않습니다.

패치한 버전이 일관되게 사용되도록 하는 한 가지 방법은 설치하는 모든 것의 의존성을 직접 점검하고, “helloworld”가 있으면 그것을 설치할 때 사용할 요구 사항 파일을 작성하는 것입니다.

제약 파일은 더 나은 방법을 제공합니다. 조직을 위한 단일 제약 파일을 작성하고 모든 곳에서 사용하는 것입니다. 설치하는 것에 “helloworld”가 필요하면 제약 파일에 지정한 고정 버전이 사용됩니다.

제약 파일 지원은 pip 7.1에서 추가되었습니다. [20.3(2020)의 pip 의존성 해결기 변경 사항](#resolver-changes-2020)에서 상당히 포괄적인 개편을 진행하여 이전 구현의 문서화되지 않고 지원되지 않는 특이 동작을 여러 개 제거하고, 제약 파일을 순수하게 패키지의 전역 (버전) 제한을 지정하는 방법으로 축소했습니다.

요구 사항 파일과 마찬가지로 제약 파일도 <http://example.com/constraints.txt> 처럼 URL을 통해 제공할 수 있으므로, 조직에서 중앙 위치에 저장하고 제공할 수 있습니다.

### 빌드 제약

버전 25.3에 추가.

버전 26.2에서 변경: `PIP_CONSTRAINT` 환경 변수로 설정한 것을 포함하여, 제약 파일은 더 이상 격리된 빌드 환경에 영향을 주지 않습니다. 빌드 의존성을 제한하려면 빌드 제약을 사용하세요.

빌드 제약은 소스에서 패키지를 빌드하는 데 사용하는 격리된 빌드 환경에만 적용되는 제약 파일의 한 유형입니다. 환경에 설치되는 패키지에 영향을 주는 일반 제약과 달리, 빌드 제약은 빌드 과정에서 사용할 수 있는 패키지의 버전에만 영향을 줍니다.

이는 최종 설치 환경에 영향을 주지 않으면서 (`setuptools`, `cython` 등의) 빌드 의존성을 제한해야 할 때 유용합니다.

빌드 제약은 다음과 같이 사용합니다.

Unix/macOSWindows

```shell
python -m pip install --build-constraint build-constraints.txt SomePackage
```

```shell
py -m pip install --build-constraint build-constraints.txt SomePackage
```

빌드 제약 파일(`build-constraints.txt`) 예시:

```text
# Constrain setuptools version during build
setuptools>=45,<80
# Pin Cython for packages that use it to build
cython==0.29.24
```

`--build-constraint` 옵션은 `PIP_BUILD_CONSTRAINT` 환경 변수로 설정할 수 있습니다.

## 사전 릴리스 설치 제어하기

버전 26.0에 추가.

기본적으로 pip은 지정자에 사전 릴리스 버전이 포함되어 있거나(예: `SomePackage>=1.0a1`) 요구 사항을 충족하는 안정 버전이 없는 경우를 제외하고 패키지의 안정 버전을 설치합니다. `--all-releases`와 `--only-final` 옵션은 사전 릴리스 선택을 패키지별로 제어할 수 있게 합니다.

특정 패키지에 사전 릴리스를 허용하려면 `--all-releases`를 사용합니다.

Unix/macOSWindows

```shell
python -m pip install --all-releases=DependencyPackage SomePackage
python -m pip install --all-releases=:all: SomePackage
```

```shell
py -m pip install --all-releases=DependencyPackage SomePackage
py -m pip install --all-releases=:all: SomePackage
```

특정 패키지에 대해 사전 릴리스를 명시적으로 비활성화하려면 `--only-final`을 사용합니다.

Unix/macOSWindows

```shell
python -m pip install --only-final=DependencyPackage SomePackage
python -m pip install --only-final=:all: SomePackage
```

```shell
py -m pip install --only-final=DependencyPackage SomePackage
py -m pip install --only-final=:all: SomePackage
```

두 옵션 모두 모든 패키지에 적용하는 `:all:`, 설정을 지우는 `:none:`, 또는 쉼표로 구분된 패키지 이름을 받습니다. 패키지별 설정은 `:all:`을 재정의합니다. 이 옵션은 요구 사항 파일에서도 사용할 수 있습니다.

참고

`--pre` 플래그는 `--all-releases :all:`과 같지만 `--all-releases`나 `--only-final`과 함께 사용할 수 없습니다.

## 업로드 시각으로 필터링하기

버전 26.0에 추가.

`--uploaded-prior-to` 옵션을 사용하면 지정한 값 이전에 업로드된 패키지만 고려하여, 인덱스에 업로드된 시각으로 패키지를 필터링할 수 있습니다. 알려진 시점에 사용할 수 있었던 패키지만 설치하게 하여 재현 가능한 빌드를 만드는 데 유용할 수 있습니다.

Unix/macOSWindows

```shell
python -m pip install --uploaded-prior-to=2025-03-16T00:00:00Z SomePackage
python -m pip install --uploaded-prior-to=P3D SomePackage
```

```shell
py -m pip install --uploaded-prior-to=2025-03-16T00:00:00Z SomePackage
py -m pip install --uploaded-prior-to=P3D SomePackage
```

이 옵션은 여러 형식의 ISO 8601 날짜시간 문자열을 받습니다.

- `2025-03-16` - 로컬 시간대의 날짜
- `2025-03-16T12:30:00` - 로컬 시간대의 날짜시간
- `2025-03-16T12:30:00Z` - UTC 날짜시간
- `2025-03-16T12:30:00+05:00` - UTC 오프셋이 있는 날짜시간

여러 컴퓨터에서 일관성을 유지하려면 (‘Z’ 접미사가 붙은) UTC 형식이나 (‘+05:00’ 같은 시간대 오프셋이 있는) UTC 오프셋 형식을 사용하세요. 로컬 시간대 형식은 컴퓨터마다 다른 결과를 낼 수 있습니다.

버전 26.1에서 변경.

`--uploaded-prior-to`는 `PnD` 형식의 기간도 받으며, 여기서 `n`은 일수입니다. 이 경우 최소 `n`일 전에 업로드된 패키지만 고려합니다. 하루는 항상 24시간이며, 일광 절약 시간제와 기타 시간대 전환은 무시됩니다.

- `P3D` - 최소 3일 전에 업로드됨
- `P7D` - 최소 7일 전에 업로드됨
- `P30D` - 최소 30일 전에 업로드됨

구성에 설정된 기간을 재정의하려면 명령줄에서 `P0D`를 전달합니다.

경고

기간을 사용하면 새로 게시된 패키지를 피하여 공급망 공격을 막는 데 도움이 될 수 있지만, 보안 수정이 환경에 도달하는 것도 지연됩니다. 이 옵션을 사용한다면 업데이트 일정과 별개로 보안 문제를 알림받을 수 있도록 Dependabot이나 pip-audit 같은 취약점 검사 도구와 함께 사용하세요.

참고

이 옵션은 로컬 파일이나 VCS 요구 사항이 아니라 원격 인덱스의 패키지에만 적용됩니다. `pip install /path/to/package.whl`, `--find-links` 디렉터리의 패키지, `git+https://...` 같은 VCS 요구 사항 등 로컬 패키지 파일은 `--uploaded-prior-to` 설정과 관계없이 허용됩니다.

이 옵션을 사용하려면 (PyPI처럼) 업로드 시각 메타데이터를 제공하는 패키지 인덱스가 필요합니다. 인덱스가 패키지 파일의 업로드 시각 메타데이터를 제공하지 않으면 pip은 `--uploaded-prior-to`를 사용할 때 업로드 시각 메타데이터가 필요하다는 오류 메시지와 함께 즉시 실패합니다.

이 옵션은 제약 파일 같은 다른 필터링 메커니즘과 함께 사용할 수 있습니다.

Unix/macOSWindows

```shell
python -m pip install -c constraints.txt --uploaded-prior-to=2025-03-16 SomePackage
```

```shell
py -m pip install -c constraints.txt --uploaded-prior-to=2025-03-16 SomePackage
```

## 패키지 메타데이터 새로 고치기

버전 26.2에 추가.

기본적으로 pip은 패키지를 찾을 때 캐시된 패키지 인덱스 정보를 사용할 수 있습니다. 방금 새 버전의 패키지를 게시했고 캐시가 만료되기를 기다리지 않고 바로 설치하려면 `--refresh-package`를 사용하세요.

Unix/macOSWindows

```shell
python -m pip install --refresh-package=requests requests
```

```shell
py -m pip install --refresh-package=requests requests
```

이 옵션은 모든 패키지를 강제로 새로 고치는 `:all:`, 새로 고침을 완전히 비활성화하는 `:none:`, 또는 특정 패키지만 새로 고치기 위한 쉼표로 구분된 패키지 이름 목록을 받습니다.

Unix/macOSWindows

```shell
# Refresh metadata for a single package
python -m pip install --refresh-package=requests requests

# Refresh metadata for multiple packages
python -m pip install --refresh-package=requests,urllib3 requests urllib3

# Refresh metadata for all packages
python -m pip install --refresh-package=:all: -r requirements.txt

# Disable refresh explicitly
python -m pip install --refresh-package=:none: -r requirements.txt
```

```shell
py -m pip install --refresh-package=requests requests
py -m pip install --refresh-package=requests,urllib3 requests urllib3
py -m pip install --refresh-package=:all: -r requirements.txt
py -m pip install --refresh-package=:none: -r requirements.txt
```

## 의존성 그룹

버전 25.1에 추가.

“의존성 그룹”은 `pyproject.toml` 파일에 저장된, 설치할 항목의 목록입니다.

의존성 그룹은 논리적으로 [요구 사항 파일](#requirements-files)의 내용과 비슷한 요구 사항의 목록일 뿐입니다. 요구 사항 파일과 달리 의존성 그룹에는 [pip install](cli/pip_install.md#pip-install)의 패키지가 아닌 인자를 포함할 수 없습니다.

그룹은 다음과 같이 선언할 수 있습니다.

```toml
# pyproject.toml
[dependency-groups]
groupA = [
    "pkg1",
    "pkg2",
]
```

그리고 다음과 같이 [pip install](cli/pip_install.md#pip-install)로 설치합니다.

Unix/macOSWindows

```shell
python -m pip install --group groupA
```

```shell
py -m pip install --group groupA
```

`[dependency-groups]` 내용에 대한 전체 세부 사항과 더 많은 예시는 [명세 문서](https://packaging.python.org/en/latest/specifications/dependency-groups/#dependency-groups "(pypug에서)")에서 확인할 수 있습니다.

참고

의존성 그룹은 표준으로 정의되어 있으므로, 요구 사항에 `pip` 전용 구문을 지원하지 않고 [표준 의존성 지정자](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#dependency-specifiers "(pypug에서)")만 지원합니다.

Pip은 `pyproject.toml` 파일을 찾기 위해 프로젝트나 디렉터리를 검색하지 않습니다. `--group` 옵션을 사용하여 파일 경로를 전달하며, 위 예시처럼 경로를 생략하면 기본적으로 현재 디렉터리의 `pyproject.toml`을 사용합니다. 명시적인 경로를 사용하면 [pip install](cli/pip_install.md#pip-install)이 다른 디렉터리의 파일을 사용할 수 있습니다. 예:

Unix/macOSWindows

```shell
python -m pip install --group './project/subproject/pyproject.toml:groupA'
```

```shell
py -m pip install --group './project/subproject/pyproject.toml:groupA'
```

이를 통해 여러 다른 프로젝트의 그룹을 한 번에 설치할 수도 있습니다. 예를 들어 디렉터리 구조가 다음과 같다면:

```python
+ project/
  + sub1/
    - pyproject.toml
  + sub2/
    - pyproject.toml
```

`project/` 디렉터리에서 하위 프로젝트의 그룹을 다음과 같이 설치할 수 있습니다.

Unix/macOSWindows

```shell
python -m pip install --group './sub1/pyproject.toml:groupA' --group './sub2/pyproject.toml:groupB'
```

```shell
py -m pip install --group './sub1/pyproject.toml:groupA' --group './sub2/pyproject.toml:groupB'
```

### 잠금 파일의 기본이 아닌 그룹

기본적으로 `-r pylock.toml`은 잠금 파일의 기본 그룹을 설치합니다. 대신 기본이 아닌 그룹을 선택하려면 로컬 잠금 파일의 경로와 각 그룹 이름을 `--group`에 전달합니다.

Unix/macOSWindows

```shell
python -m pip install --group pylock.toml:dev --group pylock.toml:docs
```

```shell
py -m pip install --group pylock.toml:dev --group pylock.toml:docs
```

기본 그룹도 포함하려면 두 명령 중 하나에 `-r pylock.toml`을 추가하세요. 마커가 없는 잠금 항목은 두 경우 모두 포함됩니다. `pylock.tests.toml` 같은 이름이 지정된 잠금 파일도 지원됩니다.

extras는 `--group "pylock.toml[extra]:dev"`로 선택할 수 있습니다. 같은 잠금 파일을 반복해서 참조하면 패키지 마커를 평가하기 전에 extras와 그룹이 결합됩니다.

## 의존성만 설치하기

버전 26.2에 추가.

패키지 자체가 아니라 패키지의 의존성만 설치하고 싶은 경우가 있습니다. 제공된 패키지의 의존성만 처리하도록 pip에 지시하는 `--only-deps` 플래그로 이를 할 수 있습니다. 의존성 `SomeDependency`가 있는 `SomePackage` 패키지를 생각해 봅시다. `SomePackage`는 설치하지 않고 `SomeDependency`를 설치하려면 다음과 같이 합니다.

Unix/macOSWindows

```shell
python -m pip install SomePackage --only-deps
```

```shell
py -m pip install SomePackage --only-deps
```

`--only-deps`는 레거시 해결기(`--use-deprecated=legacy-resolver`), 의존성 그룹(`--group`), `-r`/ `--requirement`, `--requirements-from-script`, `--no-deps`와 함께 사용할 수 없습니다.

일부 상황에서 `--only-deps`는 혼란스러워 보이는 동작을 할 수 있습니다. 위의 예시, 즉 `SomeDependency`에 의존하는 `SomePackage`를 생각해 봅시다. `--only-deps`와 함께 둘 다 지정하면, 두 의존성 모두 사용자가 제공한 것이므로 pip은 `SomeDependency`를 설치하지 않습니다.

Unix/macOSWindows

```shell
python -m pip install SomePackage SomeDependency --only-deps
```

```shell
py -m pip install SomePackage SomeDependency --only-deps
```

그 이유는 사용자의 의도를 알 수 없기 때문입니다. 사용자가 `SomePackage`의 의존성으로서 `SomeDependency`를 설치하려는 것인지, 아니면 설치하지 않으려는 것인지 pip은 추측할 수 없습니다. 따라서 구현을 단순하게 유지하고 신중을 기하기 위해 pip은 SomeDependency를 설치하지 않습니다.

### `--only-deps`와 `--requirement` / `--requirements-from-script` 및 `--group`에 대한 참고 사항

`--only-deps` 옵션은 본질적으로 `--requirement` 및 `--group`과 호환되지 않습니다.

`--requirements`의 경우 지정된 모든 패키지는 사용자가 제공한 것으로 간주됩니다. 따라서 pip이 두 옵션을 함께 허용한다면, 요구 사항 파일에 나열된 패키지는 설치되지 않고 나열되지 않은 모든 의존성이 설치될 것입니다. `--requirements-from-script`에도 똑같이 적용됩니다.

마찬가지로 `--group` 옵션은 이미 문서 빌드나 개발자 환경 설정처럼 특정 목적을 위한 의존성 집합만 설치할 수 있게 합니다. Pip은 그룹의 구성원을 사용자가 제공한 것으로 간주합니다. 이를 `--only-deps`와 함께 사용하면 사용자가 그룹에 나열된 패키지의 의존성을 설치하려는 것인지, 그룹의 패키지가 설치되기를 기대하는 것인지 알 수 없게 됩니다.

## 휠에서 설치하기

“휠”은 빌드된 아카이브 형식으로, 소스 아카이브에서 빌드하고 설치하는 것에 비해 설치 속도를 크게 높일 수 있습니다. 자세한 내용은 [명세](https://packaging.python.org/en/latest/specifications/binary-distribution-format/#binary-distribution-format "(pypug에서)")를 참고하세요.

Pip은 휠을 사용할 수 있으면 휠을 선호합니다. 이를 비활성화하려면 [pip install](cli/pip_install.md#pip-install)에 [--no-binary](cli/pip_install.md#install-no-binary) 플래그를 사용하세요.

요구를 충족하는 휠이 없으면 pip은 기본적으로 소스 아카이브를 찾습니다.

휠 아카이브에서 직접 설치하려면 다음과 같이 합니다.

Unix/macOSWindows

```shell
python -m pip install SomePackage-1.0-py2.py3-none-any.whl
```

```shell
py -m pip install SomePackage-1.0-py2.py3-none-any.whl
```

휠의 `provides_extras` 메타데이터에 제공된 선택적 의존성을 포함하려면 설치 대상 이름을 따옴표로 감싸야 합니다.

Unix/macOSWindows

```shell
python -m pip install './somepackage-1.0-py2.py3-none-any.whl[my-extras]'
```

```shell
py -m pip install './somepackage-1.0-py2.py3-none-any.whl[my-extras]'
```

참고

향후 `path[extras]` 구문은 사용 중단될 수 있습니다. 가능하면 [표준](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#dependency-specifiers "(pypug에서)") 구문을 사용하는 것이 좋습니다.

휠을 사용할 수 없는 경우를 위해, pip은 모든 요구 사항과 의존성의 휠을 빌드하는 [pip wheel](cli/pip_wheel.md#pip-wheel)을 편의 기능으로 제공합니다.

요구 사항과 모든 의존성의 휠을 로컬 디렉터리에 빌드하려면 다음과 같이 합니다.

Unix/macOSWindows

```shell
python -m pip install wheel
python -m pip wheel --wheel-dir=/local/wheels -r requirements.txt
```

```shell
py -m pip install wheel
py -m pip wheel --wheel-dir=/local/wheels -r requirements.txt
```

*그런 다음* (PyPI가 아니라) 로컬 휠 디렉터리만 사용하여 해당 요구 사항을 설치하려면 다음과 같이 합니다.

Unix/macOSWindows

```shell
python -m pip install --no-index --find-links=/local/wheels -r requirements.txt
```

```shell
py -m pip install --no-index --find-links=/local/wheels -r requirements.txt
```

## 패키지 제거하기

Pip은 다음과 같이 대부분의 패키지를 제거할 수 있습니다.

Unix/macOSWindows

```shell
python -m pip uninstall SomePackage
```

```shell
py -m pip uninstall SomePackage
```

Pip은 새 버전으로 업그레이드하기 전에 이전 버전의 패키지를 자동으로 제거하기도 합니다.

자세한 내용과 예시는 [pip uninstall](cli/pip_uninstall.md#pip-uninstall) 레퍼런스를 참고하세요.

## 패키지 나열하기

설치된 패키지를 나열하려면:

Unix/macOSWindows

```console
$ python -m pip list
docutils (0.9.1)
Jinja2 (2.6)
Pygments (1.5)
Sphinx (1.1.2)
```

```console
C:\> py -m pip list
docutils (0.9.1)
Jinja2 (2.6)
Pygments (1.5)
Sphinx (1.1.2)
```

오래된 패키지를 나열하고 사용 가능한 최신 버전을 표시하려면:

Unix/macOSWindows

```console
$ python -m pip list --outdated
docutils (Current: 0.9.1 Latest: 0.10)
Sphinx (Current: 1.1.2 Latest: 1.1.3)
```

```console
C:\> py -m pip list --outdated
docutils (Current: 0.9.1 Latest: 0.10)
Sphinx (Current: 1.1.2 Latest: 1.1.3)
```

설치된 패키지에 대한 세부 정보를 표시하려면:

Unix/macOSWindows

```console
$ python -m pip show sphinx
---
Name: Sphinx
Version: 1.1.3
Location: /my/env/lib/pythonx.x/site-packages
Requires: Pygments, Jinja2, docutils
```

```console
C:\> py -m pip show sphinx
---
Name: Sphinx
Version: 1.1.3
Location: /my/env/lib/pythonx.x/site-packages
Requires: Pygments, Jinja2, docutils
```

자세한 내용과 예시는 [pip list](cli/pip_list.md#pip-list)와 [pip show](cli/pip_show.md#pip-show) 레퍼런스 페이지를 참고하세요.

## 패키지 검색하기

Pip은 `pip search` 명령을 사용하여 XML-RPC 검색 API를 제공하는 원격 인덱스에서 패키지를 검색할 수 있습니다.

Unix/macOSWindows

```shell
python -m pip search "query"
```

```shell
py -m pip search "query"
```

쿼리는 모든 패키지의 이름과 요약을 검색하는 데 사용됩니다.

참고

[PyPI](https://pypi.org/)는 XML-RPC 검색 API를 제거했으므로 `pip search`는 더 이상 PyPI에서 작동하지 않습니다. PyPI에서 패키지를 검색하려면 대신 브라우저에서 [PyPI 검색 페이지](https://pypi.org/search/)를 사용하세요.

자세한 내용과 예시는 [pip search](cli/pip_search.md#pip-search) 레퍼런스를 참고하세요.

구성

이 내용은 이제 [구성](topics/configuration.md)에서 다룹니다.

구성 파일

이 내용은 이제 [구성](topics/configuration.md)에서 다룹니다.

환경 변수

이 내용은 이제 [구성](topics/configuration.md)에서 다룹니다.

구성 우선순위

이 내용은 이제 [구성](topics/configuration.md)에서 다룹니다.

## 명령 자동 완성

Pip은 bash, zsh, fish에서 명령줄 자동 완성을 지원합니다.

bash에서 설정하려면:

```python
python -m pip completion --bash >> ~/.profile
```

zsh에서 설정하려면:

```python
python -m pip completion --zsh >> ~/.zshrc
```

`command not found: compdef`가 표시되면, `~/.zshrc`에서 추가된 pip 스니펫보다 앞서 자동 완성을 초기화하는지 확인하세요(예: `autoload -Uz compinit && compinit` 실행).

fish에서 설정하려면:

```python
python -m pip completion --fish > ~/.config/fish/completions/pip.fish
```

powershell에서 설정하려면:

```python
python -m pip completion --powershell | Out-File -Encoding default -Append $PROFILE
```

또는 셸의 eval 함수로 `completion` 명령의 결과를 직접 사용할 수 있습니다. 예를 들어 시작 파일에 다음을 추가합니다:

```python
eval "`pip completion --bash`"
```

## 로컬 패키지에서 설치하기

경우에 따라 PyPI로 가는 트래픽 없이 로컬 패키지에서만 설치하고 싶을 수 있습니다.

먼저 요구 사항을 충족하는 아카이브를 내려받습니다.

Unix/macOSWindows

```shell
python -m pip download --destination-directory DIR -r requirements.txt
```

```shell
py -m pip download --destination-directory DIR -r requirements.txt
```

`pip download`는 PyPI에서 내려받기 전에 먼저 휠 캐시를 확인합니다. 요구 사항을 이전에 설치한 적이 없다면 해당 항목의 휠 캐시가 없을 것입니다. 이 경우 일부 요구 사항이 PyPI에서 휠로 제공되지 않는데 휠을 원한다면 대신 다음을 실행하세요.

Unix/macOSWindows

```shell
python -m pip wheel --wheel-dir DIR -r requirements.txt
```

```shell
py -m pip wheel --wheel-dir DIR -r requirements.txt
```

그런 다음 로컬에서만 설치하려면 다음과 같이 [--find-links](cli/pip_install.md#install-find-links)와 [--no-index](cli/pip_install.md#install-no-index)를 사용합니다.

Unix/macOSWindows

```shell
python -m pip install --no-index --find-links=DIR -r requirements.txt
```

```shell
py -m pip install --no-index --find-links=DIR -r requirements.txt
```

## “필요한 경우에만” 재귀적 업그레이드

이제 `pip install --upgrade`에는 pip이 의존성 업그레이드를 처리하는 방법을 제어하는 `--upgrade-strategy` 옵션이 있습니다. 두 가지 업그레이드 전략이 지원됩니다.

- `eager`: 의존성이 새로운 상위 요구 사항을 여전히 충족하는지와 관계없이 모든 의존성을 업그레이드합니다
- `only-if-needed`: 새로운 상위 요구 사항을 충족하지 않는 경우에만 의존성을 업그레이드합니다

기본 전략은 `only-if-needed`입니다. 충돌하는 의존성을 업그레이드할 때 `eager`가 문제를 일으키는 특성 때문에 pip 10.0에서 변경되었습니다.

`--upgrade`는 *직접 요구 사항*(예: 명령줄이나 요구 사항 파일로 지정한 것)에 영향을 주고, `--upgrade-strategy`는 *간접 요구 사항*(직접 요구 사항의 의존성)에 영향을 준다는 점에 유의해야 합니다.

예를 들어 `SomePackage`에 `SomeDependency`라는 의존성이 있고, 둘 다 이미 설치되어 있지만 사용 가능한 최신 버전은 아니라고 합시다.

- `pip install SomePackage`: 기존 `SomePackage`나 `SomeDependency`를 업그레이드하지 않습니다.
- `pip install --upgrade SomePackage`: `SomePackage`는 업그레이드하지만 `SomeDependency`는 업그레이드하지 않습니다(최소 요구 사항이 충족되지 않는 경우는 예외).
- `pip install --upgrade SomePackage --upgrade-strategy=eager`: `SomePackage`와 `SomeDependency`를 모두 업그레이드합니다.

참고로 과거에 `only-if-needed` 동작을 얻기 위한 “해결책”은 다음과 같았습니다.

Unix/macOSWindows

```shell
python -m pip install --upgrade --no-deps SomePackage
python -m pip install SomePackage
```

```shell
py -m pip install --upgrade --no-deps SomePackage
py -m pip install SomePackage
```

eager 업그레이드 동작에 대한 더 안전한 대안으로 `upgrade-all` 명령에 대한 제안이 검토되고 있습니다.

## 사용자 설치

Python 2.6에서 [설치를 위한 “사용자 스킴”](https://docs.python.org/3/library/sysconfig.html#sysconfig-user-scheme)이 도입되었습니다. 이는 모든 Python 배포판이 사용자별로 지정된 대체 설치 위치를 지원한다는 의미입니다. 각 OS의 기본 위치는 [site.USER_BASE](https://docs.python.org/3/library/site.html#site.USER_BASE) 변수에 대한 Python 문서에 설명되어 있습니다. 이 설치 모드는 `pip install`에 [--user](cli/pip_install.md#install-user) 옵션을 지정하여 켤 수 있습니다.

또한 `PYTHONUSERBASE` 환경 변수를 설정하여 `site.USER_BASE`의 값을 업데이트하면 “사용자 스킴”을 사용자 정의할 수 있습니다.

`site.USER_BASE`를 ‘/myappenv’로 사용자 정의한 환경에 “SomePackage”를 설치하려면 다음과 같이 합니다.

Unix/macOSWindows

```shell
export PYTHONUSERBASE=/myappenv
python -m pip install --user SomePackage
```

```shell
set PYTHONUSERBASE=c:/myappenv
py -m pip install --user SomePackage
```

`pip install --user`는 네 가지 규칙을 따릅니다.

1. 전역으로 설치된 패키지가 python 경로에 있고 설치 요구 사항과 *충돌*하면, 무시되며 제거되지 *않습니다*.
2. 전역으로 설치된 패키지가 python 경로에 있고 설치 요구 사항을 *충족*하면, pip은 아무 일도 하지 않고 요구 사항이 충족되었다고 보고합니다(`--system-site-packages` virtualenv에 패키지를 설치할 때 전역 패키지가 요구 사항을 충족할 수 있는 것과 비슷합니다).
3. Pip은 사용자 사이트가 python 경로에 없으므로 `--no-site-packages` virtualenv(즉, 기본 유형의 virtualenv)에서 `--user` 설치를 수행하지 않습니다. 설치해도 의미가 없기 때문입니다.
4. `--system-site-packages` virtualenv에서 pip은 virtualenv의 site-packages에 있는 패키지와 충돌하는 패키지를 설치하지 않습니다. --user 설치는 sys.path 우선순위가 없어 의미가 없기 때문입니다.

규칙을 더 명확히 하기 위한 몇 가지 예시는 다음과 같습니다.

`--no-site-packages` virtualenv(즉, 기본 유형) 안에서:

Unix/macOSWindows

```console
$ python -m pip install --user SomePackage
Can not perform a '--user' install. User site-packages are not visible in this virtualenv.
```

```console
C:\> py -m pip install --user SomePackage
Can not perform a '--user' install. User site-packages are not visible in this virtualenv.
```

`SomePackage==0.3`이 이미 virtualenv에 설치된 `--system-site-packages` virtualenv 안에서:

Unix/macOSWindows

```console
$ python -m pip install --user SomePackage==0.4
Will not install to the user site because it will lack sys.path precedence
```

```console
C:\> py -m pip install --user SomePackage==0.4
Will not install to the user site because it will lack sys.path precedence
```

`SomePackage`가 전역으로 설치되어 있지 *않은* 실제 python 안에서:

Unix/macOSWindows

```console
$ python -m pip install --user SomePackage
[...]
Successfully installed SomePackage
```

```console
C:\> py -m pip install --user SomePackage
[...]
Successfully installed SomePackage
```

`SomePackage`가 전역으로 설치되어 *있지만* 최신 버전이 *아닌* 실제 python 안에서:

Unix/macOSWindows

```console
$ python -m pip install --user SomePackage
[...]
Requirement already satisfied (use --upgrade to upgrade)
$ python -m pip install --user --upgrade SomePackage
[...]
Successfully installed SomePackage
```

```console
C:\> py -m pip install --user SomePackage
[...]
Requirement already satisfied (use --upgrade to upgrade)
C:\> py -m pip install --user --upgrade SomePackage
[...]
Successfully installed SomePackage
```

`SomePackage`가 전역으로 설치되어 *있고* 최신 버전인 실제 python 안에서:

Unix/macOSWindows

```console
$ python -m pip install --user SomePackage
[...]
Requirement already satisfied (use --upgrade to upgrade)
$ python -m pip install --user --upgrade SomePackage
[...]
Requirement already up-to-date: SomePackage
# force the install
$ python -m pip install --user --ignore-installed SomePackage
[...]
Successfully installed SomePackage
```

```console
C:\> py -m pip install --user SomePackage
[...]
Requirement already satisfied (use --upgrade to upgrade)
C:\> py -m pip install --user --upgrade SomePackage
[...]
Requirement already up-to-date: SomePackage
# force the install
C:\> py -m pip install --user --ignore-installed SomePackage
[...]
Successfully installed SomePackage
```

반복 가능성 보장하기

이 내용은 이제 [반복 가능한 설치](topics/repeatable-installs.md)에서 다룹니다.

충돌하는 의존성 해결하기

이 내용은 이제 [의존성 해결](topics/dependency-resolution.md)에서 다룹니다.

## 프로그램에서 pip 사용하기

앞서 언급했듯이 pip은 명령줄 프로그램입니다. pip은 Python으로 구현되어 있어 Python 코드에서 `import pip`으로 사용할 수 있지만, 이런 식으로 pip의 내부 API를 사용해서는 안 됩니다. 여기에는 여러 가지 이유가 있습니다.

1. pip 코드는 자신이 프로그램의 전역 상태를 단독으로 제어한다고 가정합니다. pip은 사용자 코드가 영향을 받을 가능성을 고려하지 않고 로깅 시스템 구성이나 표준 IO 스트림의 값 같은 것을 관리합니다.
2. Pip의 코드는 스레드 안전하지 *않습니다*. 스레드에서 pip을 실행하면 사용자 코드나 pip의 코드가 예상대로 작동한다는 보장이 없습니다.
3. Pip은 작업을 마치면 프로세스가 종료될 것이라고 가정합니다. 그 시점 이후에도 다른 코드가 계속 실행될 가능성을 처리할 필요가 없으므로, (예를 들어) 같은 프로세스에서 pip을 두 번 호출하면 문제가 생길 가능성이 높습니다.

이것은 pip을 라이브러리로 사용할 수 있다는 생각에 pip 개발자가 원칙적으로 반대한다는 의미가 아닙니다. 단지 pip이 그런 방식으로 작성되지 않았을 뿐이며, 라이브러리로 사용할 수 있도록 내부를 재설계하고, 위의 모든 문제를 처리하고, 여러 pip 릴리스에 걸쳐 계속 사용할 수 있다고 보장할 만큼 쓸 만하고 견고하며 안정적인 API를 설계하는 것은 매우 많은 작업입니다. 그리고 현재는 그런 작업을 고려할 만한 자원조차 없습니다.

이것이 실제로 의미하는 바는 pip 내부의 모든 것이 구현 세부 사항으로 간주된다는 것입니다. 임포트 이름이 `pip`이라는 사실조차 예고 없이 바뀔 수 있습니다. 가능한 한 문제를 일으키지 않으려고 노력하지만, 모든 내부 API는 언제든 어떤 이유로든 바뀔 수 있습니다. 또한 지원되지 않는 방식으로 pip을 사용해서 생긴 문제는 일반적으로 수정하지 *않는다*는 의미이기도 합니다.

실행 중인 Python 프로세스의 `sys.path`에 패키지를 설치하는 것은 주의해서 해야 한다는 점도 알아 두어야 합니다. 임포트 시스템은 특정 데이터를 캐시하므로, 프로그램이 실행되는 동안 새 패키지를 설치하면 항상 예상대로 동작하지는 않을 수 있습니다. 실제로 문제가 되는 경우는 드물지만 알고 있어야 합니다.

위의 내용에도 불구하고 프로그램 안에서 pip을 실행하기로 결정했다면 어떤 선택지가 있는지 살펴볼 가치가 있습니다. 가장 신뢰할 수 있고 완전히 지원되는 접근 방식은 pip을 하위 프로세스에서 실행하는 것입니다. 표준 `subprocess` 모듈을 사용하면 쉽게 할 수 있습니다:

```python
subprocess.check_call([sys.executable, '-m', 'pip', 'install', 'my_package'])
```

출력을 추가로 처리하려면 모듈의 다른 API 중 하나를 사용하세요. 여기서는 설치된 패키지를 요구 사항 형식으로 출력하는 [freeze](https://pip.pypa.io/en/latest/reference/pip_freeze/)를 사용합니다:

```python
reqs = subprocess.check_output([sys.executable, '-m', 'pip', 'freeze'])
```

다운로드 진행 상황을 프로그래밍 방식으로 모니터링하려면 `--progress-bar=raw` 옵션을 사용하세요. 이 옵션은 stdout에 `Progress CURRENT of TOTAL` 형식의 줄을 출력하며, `CURRENT`와 `TOTAL`은 정수이고 단위는 바이트입니다. 실제 총량을 알 수 없으면 `TOTAL`은 `0`으로 설정됩니다. 향후 버전에서 pip 출력의 구체적인 형식이 같다는 보장은 *없습니다*.

pip의 명령줄 기능을 사용하려는 것이 아니라 Python 패키지, 그 메타데이터 또는 PyPI를 다루는 코드를 구현하려는 것이라면, 이런 기능을 제공하는 다른 지원되는 패키지를 고려해야 합니다. 고려할 만한 몇 가지 예는 다음과 같습니다.

- `packaging` - 표준 패키지 메타데이터(버전, 요구 사항 등)를 다루는 유틸리티.
- Python 표준 라이브러리의 `importlib.metadata` - 사용자가 시스템에 설치한 패키지를 조회하는 함수.
- `distlib` - 패키징 및 배포 유틸리티(PyPI와 상호작용하는 함수 포함).

## 20.3(2020)의 pip 의존성 해결기 변경 사항

Pip 20.3에는 새로운 의존성 해결기가 있으며, Python 3 사용자에게는 기본적으로 켜져 있습니다. (Pip 20.1과 20.2에는 선택적 사용자 플래그 뒤에 숨겨진 새 의존성 해결기의 사전 릴리스 버전이 포함되어 있었습니다.) 마이그레이션 안내, 레거시 해결기를 호출하는 방법, 사용 중단 일정은 아래에서 확인하세요. 시청할 수 있는 [2분짜리 설명 영상](https://www.youtube.com/watch?v=B4GQCBBsuNU)도 만들었습니다.

테스터의 피드백에 따라 pip 의존성 해결기를 계속 개선할 것입니다. [해결기 테스트 설문](https://tools.simplysecure.org/survey/index.php?r=survey/index&sid=989272&lang=en)을 통해 피드백을 보내 주세요.

### 주의할 점

이번 릴리스의 큰 변화는 pip 내부의 의존성 해결기에 대한 것입니다.

컴퓨터는 소프트웨어를 설치하는 올바른 순서를 알아야 합니다(”`x`를 설치하려면 먼저 `y`를 설치해야 한다”). 따라서 Python 프로그래머가 소프트웨어를 패키지로 공유할 때는 이러한 설치 선행 조건을 정확하게 설명해야 하고, pip은 충돌하는 지시를 받는 까다로운 상황을 헤쳐 나가야 합니다. 이 새로운 의존성 해결기는 pip이 그 까다로운 로직을 더 잘 처리하게 하고, pip을 더 쉽게 사용하고 문제를 해결할 수 있게 해 줍니다.

해결기의 가장 중요한 변경 사항은 다음과 같습니다.

- **비일관성을 줄입니다**. *서로 일관되지 않은 패키지 조합을 더 이상 설치하지 않습니다*. 이전 버전의 pip에서는 설치된 다른 패키지가 선언한 요구 사항을 충족하지 않는 패키지를 설치할 수 있습니다. 예를 들어 pip 20.0에서 `pip install "six<1.12" "virtualenv==20.0.2"`는 잘못된 동작을 합니다. `virtualenv==20.0.2`에 `six>=1.12.0,<2`가 필요한데도([여기에 정의됨](https://github.com/pypa/virtualenv/blob/20.0.2/setup.cfg#L42-L50)) `six==1.11`을 “성공적으로” 설치합니다. 대신 새 해결기는 그런 입력을 받으면 아무것도 설치하지 않고 바로 거부합니다.
- **더 엄격합니다**. 요구 사항이 호환되지 않는 두 패키지를 설치하도록 pip에 요청하면 (이전 버전처럼 깨진 조합을 설치하는 대신) 거부합니다.

따라서 pip이 호환되지 않거나 일관되지 않은 요구 사항 조합을 처리하도록 강제하는 우회 방법을 사용해 왔다면, 지금부터 pip이 더 엄격해지므로 패키지의 근본적인 문제를 해결하기에 좋은 시점입니다.

이는 또한 `pip install` 명령을 실행할 때 pip이 그 명령에서 설치하는 패키지만 고려하며 **이미 설치된 패키지를 망가뜨릴 수 있다**는 의미입니다. 환경이 항상 일관되도록 보장하지는 않습니다. `pip install x`를 실행한 다음 `pip install y`를 실행하면, 하나의 명령으로 `pip install x y`를 실행했을 때와 다른 버전의 `y`를 얻을 수도 있습니다. 이 동작을 변경하는 것을 고려하고 있으며([#7744](https://github.com/pypa/pip/issues/7744) 참고) pip이 어떻게 동작해야 하는지 의견을 듣고 싶습니다. [충돌을 일으키는 업그레이드에 관한 설문](https://docs.google.com/forms/d/e/1FAIpQLSeBkbhuIlSofXqCyhi3kGkLmtrpPOEBwr6iJA6SzHdxWKfqdA/viewform)에 답해 주세요.

[제약 파일](#constraints-files), 편집 가능한 설치 및 관련 기능에 대한 지원도 변경하고 있습니다. 상당히 포괄적인 개편을 진행하여 제약 파일을 순수하게 패키지의 전역 (버전) 제한을 지정하는 방법으로 축소했으므로, 이전에 허용되던 일부 조합은 이제 오류를 일으킵니다. 구체적으로는 다음과 같습니다.

- 제약은 기존 요구 사항을 재정의하지 않습니다. 해결기의 입력으로 보이는 버전을 제한할 뿐입니다([#9020](https://github.com/pypa/pip/issues/9020) 참고)
- 편집 가능한 요구 사항(`-e .`)을 제공해도 pip은 버전 지정자나 제약을 무시하지 않으며([#8076](https://github.com/pypa/pip/issues/8076) 참고), 고정된 요구 사항과 로컬 디렉터리가 충돌하면 pip은 둘 다 충족하는 버전을 찾을 수 없다고 알립니다([#8307](https://github.com/pypa/pip/issues/8307) 참고)
- 해시 검사 모드에서는 모든 요구 사항을 버전에 대한 `==` 일치로 지정해야 하며, 제약과 함께 사용하면 잘 작동하지 않을 수 있습니다([#9020](https://github.com/pypa/pip/issues/9020)과 [#8792](https://github.com/pypa/pip/issues/8792) 참고)
- 제약을 충족하는 데 필요하면 pip은 추가 명령줄 옵션 없이도 업그레이드하거나 다운그레이드하면서 패키지를 기꺼이 다시 설치합니다([#8115](https://github.com/pypa/pip/issues/8115)와 [Options that control the installation process](https://pip.pypa.io/en/stable/development/architecture/upgrade-options.html) 참고)
- 이름 없는 요구 사항은 제약으로 허용되지 않습니다([#6628](https://github.com/pypa/pip/issues/6628)과 [#8210](https://github.com/pypa/pip/issues/8210) 참고)
- 링크는 제약으로 허용되지 않습니다([#8253](https://github.com/pypa/pip/issues/8253) 참고)
- 제약에는 extras가 있을 수 없습니다([#6628](https://github.com/pypa/pip/issues/6628) 참고)

[Python 2 Support](https://pip.pypa.io/en/stable/development/release-process.html#python-2-support) 정책에 따라 Python 2를 사용하는 pip 20.3 사용자는 기본적으로 레거시 해결기를 사용합니다. 2021년 1월의 pip 21.0에서 Python 2 지원이 완전히 중단되었으므로, Python 2 사용자는 가능한 한 빨리 Python 3으로 업그레이드해야 합니다.

### 업그레이드하고 마이그레이션하는 방법

1. `python -m pip install --upgrade pip`으로 **pip 20.3을 설치합니다**.
2. `pip check`를 실행하여 **현재 환경을 검증합니다**. 설치된 패키지 집합에 비일관성이 있으면 보고합니다. 설치 상태가 깨끗하면 새 해결기에서 문제가 생길 가능성이 훨씬 줄어듭니다(그리고 현재 환경에 숨어 있던 문제가 해결될 수도 있습니다!). `pip check`를 실행했는데 해결할 수 없는 문제가 생기면 [이슈 트래커나 대화방에서 도움을 요청](https://pip.pypa.io/)하세요.
3. **새 버전의 pip을 테스트합니다**.

   pip의 테스트 모음이 가능한 한 많은 경우를 다루도록 노력했지만, 사람들이 매우 다양한 워크플로와 빌드 과정으로 pip을 사용한다는 것을 잘 알고 있으며, 여러분의 도움 없이는 그 모두를 다룰 수 없습니다.

   - pip으로 소프트웨어를 설치한다면 새 해결기를 사용해 보고 `pip install`이 잘 작동하는지 알려 주세요. 다음을 시도해 보세요.

     - 여러 패키지를 동시에 설치하기
     - `requirements.txt` 파일을 사용하여 환경 다시 만들기
     - `pip install --force-reinstall`이 예상대로 동작하는지 확인하기
     - 제약 파일 사용하기
     - 아래의 “특별히 주의해서 테스트할 설정”과 “시도해 볼 예시”
   - pip이 의존성을 설치해 주는 것에 의존하는 빌드 파이프라인이 있다면 새 해결기가 필요한 일을 하는지 확인하세요.
   - 새 해결기를 사용하여 프로젝트의 CI(테스트 모음, 빌드 과정 등)를 실행하고 문제가 있으면 알려 주세요.
   - 과거에 pip의 해결기 문제를 겪은 적이 있다면 새 해결기가 이를 해결하는지 확인하고 [의존성 충돌 다루기](topics/dependency-resolution.md#fixing-conflicting-dependencies)를 읽어 보세요. 또한 현재 해결기의 한계를 해결하려고 적용한 우회 방법에서 새 해결기가 문제를 일으키는지도 알려 주세요. 사람들이 그런 우회 방법에서 원활하게 벗어날 수 있도록 해야 하기 때문입니다.
   - pip을 감싸거나 기능의 일부를 제공하기 위해 pip을 사용하는 도구를 개발하거나 지원한다면, pip 20.3과의 통합을 테스트해 주세요.
4. **문제를 해결하고, 필요하면 다음 우회 방법을 시도합니다.**

   - pip이 패키지를 설치하는 데 더 오래 걸린다면, 의존성 충돌로 인해 pip이 백트래킹하는 시간을 줄이는 방법에 대해 [의존성 해결 백트래킹](topics/dependency-resolution.md)을 읽어 보세요.
   - pip이 실제로 의존성을 해결하지 않기를 원한다면 `--no-deps` 옵션을 사용하세요. 메타데이터에는 충돌한다고 되어 있지만 실제로는 함께 작동하는 패키지 버전 집합이 있을 때 유용합니다. 장기적인 해결 방법에 대한 안내는 [의존성 충돌 다루기](topics/dependency-resolution.md#fixing-conflicting-dependencies)를 읽어 보세요.
   - 해결 오류가 발생하여 근본 원인을 수정하는 동안 우회 방법이 필요하다면, `--use-deprecated=legacy-resolver` 플래그를 사용하여 이전 해결기 동작을 선택할 수 있습니다. 이는 pip 21.0을 릴리스할 때까지 작동합니다([사용 중단 일정](#deprecation-timeline-for-2020-resolver-changes) 참고).
5. [해결기 테스트 설문](https://tools.simplysecure.org/survey/index.php?r=survey/index&sid=989272&lang=en)을 통해 **버그를 보고해 주세요**.

### 특별히 주의해서 테스트할 설정

- 100개 이상의 패키지가 있는 요구 사항 파일
- 여러 요구 사항 파일이 관련된 설치 워크플로
- 해시([해시 검사 모드](topics/secure-installs.md#hash-checking-mode))나 고정된 의존성(예: `pip-tools`의 `pip-compile` 출력)이 포함된 요구 사항 파일
- [제약 파일](#constraints-files) 사용
- 지속적 통합/지속적 배포 설정
- [VCS 지원](topics/vcs-support.md)에 따른 모든 종류의 버전 관리 시스템(즉, Git, Subversion, Mercurial, CVS)에서 설치
- 로컬 디렉터리에 있는 소스 코드에서 설치

#### 시도해 볼 예시

설치:

- [tensorflow](https://pypi.org/project/tensorflow/)
- `hacking`
- `pycodestyle`
- `pandas`
- `tablib`
- `elasticsearch`와 `requests`를 함께
- `six`와 `cherrypy`를 함께
- `pip install flake8-import-order==0.17.1 flake8==3.5.0 --use-feature=2020-resolver`
- `pip install tornado==5.0 sprockets.http==1.5.0 --use-feature=2020-resolver`

시도:

- `pip install`
- `pip uninstall`
- `pip check`
- `pip cache`

### 알려 주세요

특히 피드백을 받고 싶은 사항은 다음과 같습니다.

- 새 해결기가 잘못된 결과를 만드는 경우. 당연히 여기에 해당합니다. 이런 경우가 많지 않기를 바라지만, 레거시 해결기를 제거하기 전에 그런 버그를 잡고 싶습니다.
- 무엇을 해야 하는지 알아낼 수 있어야 한다고 생각되는데도 해결기가 오류를 낸 경우.
- 요구 사항에 문제가 있어 해결기가 오류를 내지만, 무엇이 잘못되었는지 알아내려면 더 나은 정보가 필요한 경우.
- 현재 해결기의 문제를 해결하기 위한 우회 방법이 있다면, 새 해결기 덕분에 그 우회 방법을 제거할 수 있나요? 알려 주세요!

[해결기 테스트 설문](https://tools.simplysecure.org/survey/index.php?r=survey/index&sid=989272&lang=en)을 통해 알려 주세요.

### 사용 중단 일정

[Feature Flags](https://pip.pypa.io/en/stable/development/release-process.html#feature-flags)를 사용하고 [Release Cadence](https://pip.pypa.io/en/stable/development/release-process.html#release-cadence)를 따라 해결기 전환을 다음과 같이 진행할 계획입니다.

- pip 20.1: 새 해결기의 알파 버전을 선택적 플래그 `--unstable-feature=resolver`로 직접 활성화하여 사용할 수 있었습니다. pip은 기본적으로 레거시 동작을 사용했습니다.
- pip 20.2: 새 해결기의 베타 버전을 `--use-feature=2020-resolver` 플래그로 직접 활성화하여 사용할 수 있었습니다. pip은 기본적으로 레거시 동작을 사용했습니다. pip이 기본적으로 새 해결기를 사용하기를 원하는 pip 20.2 사용자는 `pip config set global.use-feature 2020-resolver`를 실행할 수 있습니다(이에 대한 자세한 내용과 대안인 `PIP_USE_FEATURE` 환경 변수 옵션은 [이슈 8661](https://github.com/pypa/pip/issues/8661) 참고).
- pip 20.3: Python 3 환경에서 pip은 기본적으로 새 해결기를 사용하지만, 사용자는 `--use-deprecated=legacy-resolver` 플래그를 사용하여 이전 해결기 동작을 선택할 수 있습니다. Python 2 환경에서 pip은 기본적으로 이전 해결기를 사용하며, 새 해결기는 `--use-feature=2020-resolver` 플래그로 사용할 수 있습니다.
- pip 21.0: pip은 기본적으로 새 해결기를 사용하며 이전 해결기는 더 이상 지원되지 않습니다. 제거는 pip의 자원봉사 유지 관리자의 가용성에 달려 있으므로, 현재 정해지지 않은 시간이 지난 후 제거됩니다. [Python 2 Support](https://pip.pypa.io/en/stable/development/release-process.html#python-2-support) 정책에 따라 Python 2 지원이 제거됩니다.

이 작업은 pip 문서에 설명된 사용자에게 보이는 동작을 변경하지 않으므로, 이 변경은 [Deprecation Policy](https://pip.pypa.io/en/stable/development/release-process.html#deprecation-policy)의 적용을 받지 않습니다.

주의

레거시 해결기는 사용 중단되었으며 지원되지 않습니다. [설치 보고서](reference/installation-report.md) 같은 새 기능은 레거시 해결기에서 작동하지 않으며, 이 해결기는 향후 릴리스에서 제거될 예정입니다.

### 배경과 후속 조치

[PSF 블로그의 발표](https://pyfound.blogspot.com/2020/03/new-pip-resolver-to-roll-out-this-year.html)에서 논의한 것처럼, pip 팀은 새로운 “의존성 해결기”(요구 사항을 바탕으로 무엇을 설치할지 알아내는 pip의 부분)를 개발하고 있습니다.

배포 과정은 [#6536](https://github.com/pypa/pip/issues/6536)에서 추적하고 있으며, [트래픽이 적은 패키징 공지 메일링 리스트](https://mail.python.org/mailman3/lists/pypi-announce.python.org/)와 [공식 Python 블로그](https://blog.python.org/)에서 공지를 확인할 수 있습니다.

HTTPS 검증에 시스템 신뢰 저장소 사용하기

이 내용은 이제 [HTTPS 인증서](topics/https-certificates.md)에서 다룹니다.
