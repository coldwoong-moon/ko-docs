<!-- 원문: https://docs.python.org/3.15/library/importlib.metadata.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `importlib.metadata` – 패키지 메타데이터 액세스

버전 3.8에 추가.

버전 3.10에서 변경: `importlib.metadata`는 더는 잠정적이지 않습니다.

**Source code:** [Lib/importlib/metadata/__init__.py](https://github.com/python/cpython/tree/3.15/Lib/importlib/metadata/__init__.py)

`importlib.metadata`는 설치된 [배포 패키지](https://packaging.python.org/en/latest/glossary/#term-Distribution-Package)의 메타데이터, 예를 들어 진입점이나 (있다면) 최상위 이름([임포트 패키지](https://packaging.python.org/en/latest/glossary/#term-Import-Package), 모듈)에 대한 액세스를 제공하는 라이브러리입니다. 부분적으로 파이썬의 임포트 시스템 위에 구축된 이 라이브러리는, 이제는 제거된 `pkg_resources` 패키지가 이전에 노출하던 진입점과 메타데이터 API를 제공합니다. [`importlib.resources`](importlib.resources.md#module-importlib.resources "importlib.resources: Package resource reading, opening, and access")와 함께 `pkg_resources`를 대체합니다.

`importlib.metadata`는 [pip](https://pypi.org/project/pip/)와 같은 도구를 통해 파이썬의 `site-packages` 디렉터리에 설치된 제삼자 *배포 패키지*에 대해 작동합니다. 구체적으로, 발견할 수 있는 `dist-info`나 `egg-info` 디렉터리와 [핵심 메타데이터 명세](https://packaging.python.org/en/latest/specifications/core-metadata/#core-metadata)에 정의된 메타데이터를 가진 배포와 함께 작동합니다.

중요

이것들은 파이썬 코드 안에서 임포트할 수 있는 최상위 *임포트 패키지* 이름과 반드시 동등하거나 1:1로 대응하지는 *않습니다*. 하나의 *배포 패키지*는 여러 *임포트 패키지*(와 단일 모듈)를 포함할 수 있고, 하나의 최상위 *임포트 패키지*는 이름 공간 패키지라면 여러 *배포 패키지*에 매핑될 수 있습니다. 이들 사이의 매핑을 얻으려면 [packages_distributions()](#package-distributions)를 사용할 수 있습니다.

기본적으로, 배포 메타데이터는 파일 시스템이나 [`sys.path`](sys.md#sys.path "sys.path")의 zip 아카이브에 있을 수 있습니다. 확장 메커니즘을 통해, 메타데이터는 거의 어디에나 있을 수 있습니다.

더 보기

**<https://importlib-metadata.readthedocs.io/>**
  `importlib.metadata`의 백 포트를 제공하는 `importlib_metadata`의 설명서. 여기에는 이 모듈의 클래스와 함수에 대한 [API 레퍼런스](https://importlib-metadata.readthedocs.io/en/latest/api.html)와 기존 `pkg_resources` 사용자를 위한 [마이그레이션 가이드](https://importlib-metadata.readthedocs.io/en/latest/migration.html)가 포함되어 있습니다.

## 개요

`pip`를 사용하여 설치한 [배포 패키지](https://packaging.python.org/en/latest/glossary/#term-Distribution-Package)의 버전 문자열을 얻고 싶다고 합시다. 가상 환경을 만들고 무언가를 설치하는 것으로 시작합니다:

```shell-session
$ python -m venv example
$ source example/bin/activate
(example) $ python -m pip install wheel
```

다음을 실행하여 `wheel`에 대한 버전 문자열을 얻을 수 있습니다:

```pycon
(example) $ python
>>> from importlib.metadata import version
>>> version('wheel')
'0.32.3'
```

`console_scripts`, `distutils.commands` 등과 같이, EntryPoint의 프로퍼티(일반적으로 ‘group’이나 ‘name’)로 선택할 수 있는 진입점의 컬렉션을 얻을 수도 있습니다. 각 그룹은 [EntryPoint](#entry-points) 객체의 컬렉션을 포함합니다.

여러분은 [배포 메타데이터](#metadata)를 얻을 수 있습니다:

```python
>>> from importlib.metadata import metadata
>>> list(metadata('wheel'))
['Metadata-Version', 'Name', 'Version', 'Summary', 'Home-page', 'Author', 'Author-email', 'Maintainer', 'Maintainer-email', 'License', 'Project-URL', 'Project-URL', 'Project-URL', 'Keywords', 'Platform', 'Classifier', 'Classifier', 'Classifier', 'Classifier', 'Classifier', 'Classifier', 'Classifier', 'Classifier', 'Classifier', 'Classifier', 'Classifier', 'Classifier', 'Requires-Python', 'Provides-Extra', 'Requires-Dist', 'Requires-Dist']
```

또한 [배포의 버전 번호](#version)를 가져오고, [구성 파일](#files)을 나열하고, 배포의 [요구사항](#requirements) 리스트를 얻을 수 있습니다.

**exception importlib.metadata.PackageNotFoundError**
  현재 파이썬 환경에 설치되지 않은 배포 패키지를 조회할 때 이 모듈의 여러 함수가 발생시키는 [`ModuleNotFoundError`](../builtins/exceptions.md#ModuleNotFoundError "ModuleNotFoundError")의 서브 클래스.

**exception importlib.metadata.MetadataNotFound**
  비어 있거나 다른 이유로 메타데이터 파일을 포함하지 않는 배포 폴더에서 메타데이터를 로드하려고 할 때 발생하는 [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError")의 서브 클래스.

## 기능적 API

이 패키지는 공용 API를 통해 다음과 같은 기능을 제공합니다.

### 진입 지점

**importlib.metadata.entry_points(*select_params*)**
  현재 환경의 진입점을 설명하는 [`EntryPoints`](#importlib.metadata.EntryPoints "importlib.metadata.EntryPoints") 인스턴스를 반환합니다. 주어진 모든 키워드 매개변수는 개별 진입점 정의의 어트리뷰트와 비교하기 위해 `select()` 메서드로 전달됩니다.

  참고: `EntryPoint.dist` 어트리뷰트를 기반으로 진입점을 조회하려면, 대신 [`Distribution.entry_points()`](#importlib.metadata.Distribution.entry_points "importlib.metadata.Distribution.entry_points")를 사용하세요 (서로 다른 [`Distribution`](#importlib.metadata.Distribution "importlib.metadata.Distribution") 인스턴스는 같은 어트리뷰트를 가지고 있더라도 현재 같다고 비교되지 않기 때문입니다).

**class importlib.metadata.EntryPoints**
  설치된 진입점 컬렉션의 세부 정보.

  식별된 모든 진입점 그룹을 보고하는 `.groups` 어트리뷰트와, 식별된 모든 진입점 이름을 보고하는 `.names` 어트리뷰트도 제공합니다.

**class importlib.metadata.EntryPoint**
  설치된 진입점의 세부 정보.

  각 `EntryPoint` 인스턴스에는 `.name`, `.group` 및 `.value` 어트리뷰트가 있고 값을 결정하는 `.load()` 메서드가 있습니다. `.value` 어트리뷰트의 구성 요소를 가져오기 위한 `.module`, `.attr` 및 `.extras` 어트리뷰트도 있으며, `.dist`는 진입 지점을 제공하는 배포 패키지에 대한 정보를 얻는데 사용됩니다.

모든 진입 지점을 조회합니다:

```python
>>> eps = entry_points()
```

`entry_points()` 함수는 `EntryPoints` 객체를 반환하는데, 이는 모든 `EntryPoint` 객체의 컬렉션이며 편의를 위해 `names`와 `groups` 어트리뷰트를 가지고 있습니다:

```python
>>> sorted(eps.groups)
['console_scripts', 'distutils.commands', 'distutils.setup_keywords', 'egg_info.writers', 'setuptools.installation']
```

`EntryPoints`에는 특정 프로퍼티와 일치하는 진입점을 선택하는 `select()` 메서드가 있습니다. `console_scripts` 그룹의 진입점을 선택합니다:

```python
>>> scripts = eps.select(group='console_scripts')
```

동등하게, `entry_points()`는 키워드 인자를 select로 전달하므로 다음과 같이 할 수도 있습니다:

```python
>>> scripts = entry_points(group='console_scripts')
```

“wheel”이라는 이름의 특정 스크립트(wheel 프로젝트에 있습니다)를 골라냅니다:

```python
>>> 'wheel' in scripts.names
True
>>> wheel = scripts['wheel']
```

동등하게, 선택하는 동안 그 진입점을 조회합니다:

```python
>>> (wheel,) = entry_points(group='console_scripts', name='wheel')
>>> (wheel,) = entry_points().select(group='console_scripts', name='wheel')
```

결정된 진입점을 검사합니다:

```python
>>> wheel
EntryPoint(name='wheel', value='wheel.cli:main', group='console_scripts')
>>> wheel.module
'wheel.cli'
>>> wheel.attr
'main'
>>> wheel.extras
[]
>>> main = wheel.load()
>>> main
<function main at 0x103528488>
```

`group`과 `name`은 패키지 작성자가 정의한 임의의 값이며, 보통 클라이언트는 특정 그룹의 모든 진입점을 결정하려고 합니다. 진입점과 그 정의 및 사용법에 대한 자세한 내용은 [setuptools 설명서](https://setuptools.pypa.io/en/latest/userguide/entry_point.html)를 읽으세요.

버전 3.12에서 변경: “선택 가능한” 진입점은 `importlib_metadata` 3.6과 파이썬 3.10에서 도입되었습니다. 이러한 변경 전에는, `entry_points`가 매개변수를 받아들이지 않았고 항상 그룹을 키로 하는 진입점의 딕셔너리를 반환했습니다. `importlib_metadata` 5.0과 파이썬 3.12부터, `entry_points`는 항상 `EntryPoints` 객체를 반환합니다. 호환성 옵션은 [backports.entry_points_selectable](https://pypi.org/project/backports.entry_points_selectable/)을 참조하세요.

버전 3.13에서 변경: `EntryPoint` 객체는 더는 튜플류 인터페이스([`__getitem__()`](../reference/datamodel.md#object.__getitem__ "object.__getitem__"))를 제공하지 않습니다.

### 배포 메타데이터

**importlib.metadata.metadata(*distribution_name*)**
  명명된 배포 패키지에 해당하는 배포 메타데이터를 [`PackageMetadata`](#importlib.metadata.PackageMetadata "importlib.metadata.PackageMetadata") 인스턴스로 반환합니다.

  명명된 배포 패키지가 현재 파이썬 환경에 설치되어 있지 않으면 [`PackageNotFoundError`](#importlib.metadata.PackageNotFoundError "importlib.metadata.PackageNotFoundError")를 발생시킵니다.

  배포 패키지가 있지만 METADATA 파일이 없으면 [`MetadataNotFound`](#importlib.metadata.MetadataNotFound "importlib.metadata.MetadataNotFound")를 발생시킵니다.

**class importlib.metadata.PackageMetadata**
  [PackageMetadata 프로토콜](https://importlib-metadata.readthedocs.io/en/latest/api.html#importlib_metadata.PackageMetadata)의 구상 구현.

  정의된 프로토콜 메서드와 어트리뷰트를 제공하는 것 외에, 인스턴스를 서브스크립트하는 것은 `get()` 메서드를 호출하는 것과 동등합니다.

모든 [배포 패키지](https://packaging.python.org/en/latest/glossary/#term-Distribution-Package)는 `metadata()` 함수를 사용하여 추출할 수 있는 몇 가지 메타 데이터가 포함되어 있습니다:

```python
>>> wheel_metadata = metadata('wheel')
```

반환된 데이터 구조의 키는 메타데이터 키워드의 이름을 지정하고, 값은 배포 메타데이터에서 구문 분석하지 않은 채로 반환됩니다:

```python
>>> wheel_metadata['Requires-Python']
'>=2.7, !=3.0.*, !=3.1.*, !=3.2.*, !=3.3.*'
```

[`PackageMetadata`](#importlib.metadata.PackageMetadata "importlib.metadata.PackageMetadata")는 [**PEP 566**](https://peps.python.org/pep-0566/)에 따라 모든 메타데이터를 JSON 호환 형식으로 반환하는 `json` 어트리뷰트도 제공합니다:

```python
>>> wheel_metadata.json['requires_python']
'>=2.7, !=3.0.*, !=3.1.*, !=3.2.*, !=3.3.*'
```

사용 가능한 메타데이터 전체는 여기에 설명되어 있지 않습니다. 추가 세부 정보는 PyPA [핵심 메타데이터 명세](https://packaging.python.org/en/latest/specifications/core-metadata/#core-metadata)를 참조하세요.

버전 3.15에서 변경: 이전에는 부수적으로, 배포에 METADATA 파일이 없으면 빈 METADATA 파일과 구별할 수 없는 빈 `PackageMetadata`가 반환되었습니다. 이제, METADATA 파일이 없으면 `MetadataNotFound` 예외가 발생합니다.

버전 3.10에서 변경: `Description`은 이제 페이로드를 통해 제공될 때 메타데이터에 포함됩니다. 줄 연속 문자는 제거되었습니다.

`json` 어트리뷰트가 추가되었습니다.

### 배포 버전

**importlib.metadata.version(*distribution_name*)**
  명명된 배포 패키지의 설치된 배포 패키지 [버전](https://packaging.python.org/en/latest/specifications/core-metadata/#version)을 반환합니다.

  명명된 배포 패키지가 현재 파이썬 환경에 설치되어 있지 않으면 [`PackageNotFoundError`](#importlib.metadata.PackageNotFoundError "importlib.metadata.PackageNotFoundError")를 발생시킵니다.

`version()` 함수는 [배포 패키지](https://packaging.python.org/en/latest/glossary/#term-Distribution-Package)의 버전 번호를 문자열로 가져오는 가장 빠른 방법입니다:

```python
>>> version('wheel')
'0.32.3'
```

### 배포 파일

**importlib.metadata.files(*distribution_name*)**
  명명된 배포 패키지에 포함된 전체 파일 집합을 [`PackagePath`](#importlib.metadata.PackagePath "importlib.metadata.PackagePath") 인스턴스로 반환합니다.

  명명된 배포 패키지가 현재 파이썬 환경에 설치되어 있지 않으면 [`PackageNotFoundError`](#importlib.metadata.PackageNotFoundError "importlib.metadata.PackageNotFoundError")를 발생시킵니다.

  배포는 발견되었지만 배포 패키지와 연결된 파일을 보고하는 설치 데이터베이스 레코드가 없으면 [`None`](../builtins/constants.md#None "None")을 반환합니다.

**class importlib.metadata.PackagePath**
  해당 파일에 대한 배포 패키지의 설치 메타데이터에 해당하는 추가 `dist`, `size`, `hash` 프로퍼티가 있는 [`pathlib.PurePath`](pathlib.md#pathlib.PurePath "pathlib.PurePath") 파생 객체이며, 다음도 제공합니다:

  **locate()**
    가능하면 데이터에 접근할 수 있게 하는 구상 [`SimplePath`](#importlib.metadata.SimplePath "importlib.metadata.SimplePath")를 반환하고, 그렇지 않으면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

**class importlib.metadata.SimplePath**
  `exists()`인지 확인하고, `joinpath()`와 `parent`를 사용하여 탐색하고, `read_text()`와 `read_bytes()`를 사용하여 데이터를 가져올 수 있게 하는 [`pathlib.Path`](pathlib.md#pathlib.Path "pathlib.Path")의 최소 부분 집합을 나타내는 프로토콜.

`files()` 함수는 [배포 패키지](https://packaging.python.org/en/latest/glossary/#term-Distribution-Package) 이름을 받아서 이 배포가 설치한 모든 파일을 반환합니다. 예를 들면:

```python
>>> util = [p for p in files('wheel') if 'util.py' in str(p)][0]
>>> util
PackagePath('wheel/util.py')
>>> util.size
859
>>> util.dist
<importlib.metadata._hooks.PathDistribution object at 0x101e0cef0>
>>> util.hash
<FileHash mode: sha256 value: bYkw5oMccfazVCoYQwKkkemoVyMAFoR34mmKBx8R1NI>
```

일단 파일을 얻으면, 내용을 읽을 수도 있습니다:

```python
>>> print(util.read_text())
import base64
import sys
...
def as_bytes(s):
    if isinstance(s, text_type):
        return s.encode('utf-8')
    return s
```

`locate()` 메서드를 사용하여 파일의 절대 경로를 얻을 수도 있습니다:

```python
>>> util.locate()
PosixPath('/home/gustav/example/lib/site-packages/wheel/util.py')
```

메타 데이터 파일 목록 파일(`RECORD`나 `SOURCES.txt`)이 누락된 경우, `files()`는 [`None`](../builtins/constants.md#None "None")을 반환합니다. 대상 배포에 메타 데이터가 있음이 알려지지 않았을 때, 이 조건에 대한 보호로 호출자는 `files()`에 대한 호출을 [always_iterable](https://more-itertools.readthedocs.io/en/stable/api.html#more_itertools.always_iterable)이나 다른 것으로 감쌀 수 있습니다.

### 배포 요구 사항

**importlib.metadata.requires(*distribution_name*)**
  명명된 배포 패키지에 대해 선언된 의존성 지정자를 반환합니다.

  명명된 배포 패키지가 현재 파이썬 환경에 설치되어 있지 않으면 [`PackageNotFoundError`](#importlib.metadata.PackageNotFoundError "importlib.metadata.PackageNotFoundError")를 발생시킵니다.

[배포 패키지](https://packaging.python.org/en/latest/glossary/#term-Distribution-Package)의 전체 요구 사항을 얻으려면, `requires()` 함수를 사용하십시오:

```python
>>> requires('wheel')
["pytest (>=3.0.0) ; extra == 'test'", "pytest-cov ; extra == 'test'"]
```

### 임포트를 배포 패키지로 매핑하기

**importlib.metadata.packages_distributions()**
  [`sys.meta_path`](sys.md#sys.meta_path "sys.meta_path")를 통해 발견된 최상위 모듈 및 임포트 패키지 이름을, 해당 파일을 제공하는 (있다면) 배포 패키지의 이름으로 매핑한 것을 반환합니다.

  (여러 배포 패키지가 멤버를 제공할 수 있는) 이름 공간 패키지를 허용하기 위해, 각 최상위 임포트 이름은 하나의 이름에 직접 매핑되는 대신 배포 이름의 리스트에 매핑됩니다.

임포트할 수 있는 각 최상위 파이썬 모듈이나 [임포트 패키지](https://packaging.python.org/en/latest/glossary/#term-Import-Package)를 제공하는 [배포 패키지](https://packaging.python.org/en/latest/glossary/#term-Distribution-Package) 이름(이름 공간 패키지의 경우 이름들)을 결정하는 편의 메서드:

```python
>>> packages_distributions()
{'importlib_metadata': ['importlib-metadata'], 'yaml': ['PyYAML'], 'jaraco': ['jaraco.classes', 'jaraco.functools'], ...}
```

일부 편집 가능한 설치는 [최상위 이름을 제공하지 않으므로](https://github.com/pypa/packaging-problems/issues/609), 그러한 설치에서는 이 함수를 신뢰할 수 없습니다.

버전 3.10에 추가.

## 배포

위에서 설명한 모듈 수준 API가 가장 일반적이고 편리한 사용법이지만, 모든 정보는 [`Distribution`](#importlib.metadata.Distribution "importlib.metadata.Distribution") 클래스에서 접근할 수 있습니다. `Distribution`은 파이썬 [배포 패키지](https://packaging.python.org/en/latest/glossary/#term-Distribution-Package)의 메타데이터를 나타내는 추상 객체입니다. 설치된 배포 패키지에 대한 구상 `Distribution` 서브 클래스 인스턴스는 [`distribution()`](#importlib.metadata.distribution "importlib.metadata.distribution") 함수를 호출하여 얻습니다:

```python
>>> from importlib.metadata import distribution
>>> dist = distribution('wheel')
>>> type(dist)
<class 'importlib.metadata.PathDistribution'>
```

**importlib.metadata.distribution(*distribution_name*)**
  명명된 배포 패키지를 설명하는 [`Distribution`](#importlib.metadata.Distribution "importlib.metadata.Distribution") 인스턴스를 반환합니다.

  명명된 배포 패키지가 현재 파이썬 환경에 설치되어 있지 않으면 [`PackageNotFoundError`](#importlib.metadata.PackageNotFoundError "importlib.metadata.PackageNotFoundError")를 발생시킵니다.

따라서, 예를 들어 버전 번호를 얻는 다른 방법은 [`Distribution.version`](#importlib.metadata.Distribution.version "importlib.metadata.Distribution.version") 어트리뷰트를 사용하는 것입니다:

```python
>>> dist.version
'0.32.3'
```

[`entry_points()`](#importlib.metadata.entry_points "importlib.metadata.entry_points")와 [`files()`](#importlib.metadata.files "importlib.metadata.files")에도 똑같이 적용됩니다.

**class importlib.metadata.Distribution**
  설치된 배포 패키지의 세부 정보.

  참고: 서로 다른 `Distribution` 인스턴스는 설치된 같은 배포와 관련되어 있고 따라서 같은 어트리뷰트를 가지고 있더라도 현재 같다고 비교되지 않습니다.

  **static at(*path*)**

  **classmethod from_name(*name*)**
    주어진 경로에 있거나 주어진 이름을 가진 `Distribution` 인스턴스를 반환합니다.

  **classmethod discover(*, *context=None*, *kwargs*)**
    모든 패키지에 대한 `Distribution` 인스턴스의 이터러블을 반환합니다 ([distribution-discovery](#distribution-discovery)를 참조하세요).

    선택적 인자 *context*는 배포 검색을 수정하는 데 사용되는 [`DistributionFinder.Context`](#importlib.metadata.DistributionFinder.Context "importlib.metadata.DistributionFinder.Context") 인스턴스입니다. 또는, *kwargs*에 새 `DistributionFinder.Context`를 생성하기 위한 키워드 인자를 담을 수 있습니다.

  **metadata: [PackageMetadata](#importlib.metadata.PackageMetadata "importlib.metadata.PackageMetadata")**
    배포에 METADATA 파일이 없으면 [`MetadataNotFound`](#importlib.metadata.MetadataNotFound "importlib.metadata.MetadataNotFound")를 발생시킵니다.

    `Distribution` 인스턴스에서는 온갖 종류의 추가 메타데이터를 [`PackageMetadata`](#importlib.metadata.PackageMetadata "importlib.metadata.PackageMetadata") 인스턴스로 사용할 수 있습니다:

    ```python
    >>> dist.metadata['Requires-Python']
    '>=2.7, !=3.0.*, !=3.1.*, !=3.2.*, !=3.3.*'
    >>> dist.metadata['License']
    'MIT'
    ```

    사용 가능한 메타데이터 전체는 여기에 설명되어 있지 않습니다. 추가 세부 정보는 PyPA [핵심 메타데이터 명세](https://packaging.python.org/en/latest/specifications/core-metadata/#core-metadata)를 참조하세요.

  **name: [str](../builtins/stdtypes.md#str "str")**

  **requires: [list](../builtins/stdtypes.md#list "list")[[str](../builtins/stdtypes.md#str "str")]**

  **version: [str](../builtins/stdtypes.md#str "str")**
    일부 메타데이터 필드는 단축 프로퍼티로도 사용할 수 있습니다.

    버전 3.10에 추가: `name` 단축 프로퍼티가 추가되었습니다.

  **origin**
    편집 가능한 패키지의 경우, `origin` 프로퍼티가 [**PEP 610**](https://peps.python.org/pep-0610/) 메타데이터를 제공할 수 있습니다 (편집 불가능한 패키지의 경우, `origin`은 [`None`](../builtins/constants.md#None "None")입니다):

    ```python
    >>> dist.origin.url
    'file:///path/to/wheel-0.32.3.editable-py3-none-any.whl'
    ```

    `origin` 객체는 [직접 URL 데이터 구조](https://packaging.python.org/en/latest/specifications/direct-url-data-structure/)를 따릅니다.

    버전 3.13에 추가.

  **entry_points: [EntryPoints](#importlib.metadata.EntryPoints "importlib.metadata.EntryPoints")**
    이 배포 패키지가 제공하는 진입점.

  **files: [list](../builtins/stdtypes.md#list "list")[[PackagePath](#importlib.metadata.PackagePath "importlib.metadata.PackagePath")] | [None](../builtins/constants.md#None "None")**
    이 배포 패키지에 포함된 모든 파일. [`files()`](#importlib.metadata.files "importlib.metadata.files")와 마찬가지로, 레코드가 없으면 [`None`](../builtins/constants.md#None "None")을 반환합니다.

  사용자 정의 공급자를 구현할 때([implementing-custom-providers](#implementing-custom-providers)) 다음 두 추상 메서드를 구현해야 합니다:

  **locate_file(*path*)**
    `PackagePath.locate()`와 마찬가지로, 주어진 경로에 대한 [`SimplePath`](#importlib.metadata.SimplePath "importlib.metadata.SimplePath")를 반환합니다. [`os.PathLike`](os.md#os.PathLike "os.PathLike")나 [`str`](../builtins/stdtypes.md#str "str")을 받습니다.

  **read_text(*filename*)**
    `distribution.locate_file(filename).read_text()`의 줄임.

## 배포 발견

기본적으로, 이 패키지는 파일 시스템과 zip 파일 [배포 패키지](https://packaging.python.org/en/latest/glossary/#term-Distribution-Package)의 메타데이터 검색에 대한 내장 지원을 제공합니다. 이 메타데이터 파인더 검색의 기본값은 `sys.path`이지만, 그 값을 해석하는 방식이 다른 임포트 장치와 약간 다릅니다. 특히:

- `importlib.metadata`는 `sys.path`의 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 인정하지 않습니다.
- `importlib.metadata`는 `sys.path`의 [`pathlib.Path`](pathlib.md#pathlib.Path "pathlib.Path") 객체를, 그러한 값이 임포트에서는 무시됨에도 불구하고, 부수적으로 인정합니다.

**class importlib.metadata.DistributionFinder**
  설치된 배포를 발견할 수 있는 [`MetaPathFinder`](importlib.md#importlib.abc.MetaPathFinder "importlib.abc.MetaPathFinder") 서브 클래스.

  사용자 정의 공급자는 메타데이터를 제공하기 위해 이 인터페이스를 구현해야 합니다.

  > **class Context(*kwargs*)**
  >   `Context`는 배포를 검색할 때 [`distributions()`](#importlib.metadata.distributions "importlib.metadata.distributions")나 [`Distribution.discover()`](#importlib.metadata.Distribution.discover "importlib.metadata.Distribution.discover")와 같은 배포 검색 함수의 호출자에게 `.name`과 `.path` 외의 추가 세부 정보를 요청할 수단을 사용자 정의 공급자에 제공합니다.
  >
  >   예를 들어, 공급자는 “public” 또는 “private” `realm`으로 패키지 모음을 노출할 수 있습니다. 배포 검색 함수의 호출자는 특정 영역(realm)의 배포만 조회하고 싶을 수 있으며, `distributions(realm="private")`를 호출하여 그 영역의 배포만 포함하도록 사용자 정의 공급자에 알릴 수 있습니다.
  >
  >   각 `DistributionFinder`는 어떤 매개변수든 올 것으로 예상해야 하며, 적절할 때 아래에 정의된 정식 매개변수를 존중하려고 해야 합니다.
  >
  >   자세한 내용은 [사용자 정의 공급자 구현하기](#implementing-custom-providers) 섹션을 참조하세요.
  >
  >   **name**
  >     배포 파인더가 일치시켜야 하는 특정 이름.
  >
  >     `.name`이 `None`이면 모든 배포와 일치합니다.
  >
  >   **path**
  >     배포 파인더가 검색해야 하는 디렉터리 경로의 시퀀스를 제공하는 프로퍼티.
  >
  >     일반적으로 “site-packages” 디렉터리와 같은 파이썬 설치 패키지 경로를 가리키며, 기본값은 [`sys.path`](sys.md#sys.path "sys.path")입니다.

**importlib.metadata.distributions(*kwargs*)**
  모든 패키지에 대한 [`Distribution`](#importlib.metadata.Distribution "importlib.metadata.Distribution") 인스턴스의 이터러블을 반환합니다.

  *kwargs* 인자는 [`DistributionFinder.Context`](#importlib.metadata.DistributionFinder.Context "importlib.metadata.DistributionFinder.Context") 인스턴스인 키워드 인자 `context`를 담거나, 새 `DistributionFinder.Context`를 생성하기 위한 키워드 인자를 전달할 수 있습니다. `DistributionFinder.Context`는 배포 검색을 수정하는 데 사용됩니다.

## 사용자 정의 공급자 구현하기

`importlib.metadata`는 두 가지 API 표면을 다루는데, 하나는 *소비자*를 위한 것이고 다른 하나는 *공급자*를 위한 것입니다. 대부분의 사용자는 패키지가 제공하는 메타데이터를 소비하는 소비자입니다. 그러나, 사용자 정의 임포터와 함께 제공하는 것처럼, 사용자가 다른 메커니즘을 통해 메타데이터를 노출하려는 다른 사용 사례가 있습니다. 그러한 사용 사례에는 *사용자 정의 공급자*가 필요합니다.

[배포 패키지](https://packaging.python.org/en/latest/glossary/#term-Distribution-Package) 메타데이터는 [`sys.path`](sys.md#sys.path "sys.path") 검색이나 패키지 로더를 통해 직접 사용할 수 없으므로, 배포의 메타데이터는 임포트 시스템 [파인더](../reference/import.md#finders-and-loaders)를 통해 찾습니다. 배포 패키지의 메타데이터를 찾기 위해, `importlib.metadata`는 [`sys.meta_path`](sys.md#sys.meta_path "sys.meta_path")에 있는 [메타 경로 파인더](../glossary.md#term-meta-path-finder)의 리스트를 조회합니다.

이 구현에는 파일 시스템에서 발견된 배포 패키지의 메타데이터를 제공하는 훅이 `PathFinder`에 통합되어 있습니다.

추상 클래스 [`importlib.abc.MetaPathFinder`](importlib.md#importlib.abc.MetaPathFinder "importlib.abc.MetaPathFinder")는 파이썬의 임포트 시스템이 파인더에 기대하는 인터페이스를 정의합니다. `importlib.metadata`는 [`sys.meta_path`](sys.md#sys.meta_path "sys.meta_path")의 파인더에서 선택적 `find_distributions` 콜러블을 찾아 이 프로토콜을 확장하고, 이 확장된 인터페이스를 다음 추상 메서드를 정의하는 [`DistributionFinder`](#importlib.metadata.DistributionFinder "importlib.metadata.DistributionFinder") 추상 베이스 클래스로 제공합니다:

```python
@abc.abstractmethod
def find_distributions(context=DistributionFinder.Context()) -> Iterable[Distribution]:
    """Return an iterable of all Distribution instances capable of
    loading the metadata for packages for the indicated ``context``.
    """
```

[`DistributionFinder.Context`](#importlib.metadata.DistributionFinder.Context "importlib.metadata.DistributionFinder.Context") 객체는 검색할 경로와 일치시킬 이름을 나타내는 [`path`](#importlib.metadata.DistributionFinder.Context.path "importlib.metadata.DistributionFinder.Context.path")와 [`name`](#importlib.metadata.DistributionFinder.Context.name "importlib.metadata.DistributionFinder.Context.name") 프로퍼티를 제공하며, 소비자가 원하는 다른 관련 컨텍스트를 제공할 수 있습니다.

실제로, 파일 시스템이 아닌 위치에서 배포 패키지 메타데이터를 찾는 것을 지원하려면, `Distribution`의 서브 클래스를 만들고 추상 메서드를 구현하세요. 그런 다음 사용자 정의 파인더의 `find_distributions()` 메서드에서 이 파생된 `Distribution`의 인스턴스를 반환하세요.

### 예제

데이터베이스에서 파이썬 모듈을 로드하는 사용자 정의 파인더를 상상해 보세요:

```python
class DatabaseImporter(importlib.abc.MetaPathFinder):
    def __init__(self, db):
        self.db = db

    def find_spec(self, fullname, target=None) -> ModuleSpec:
        return self.db.spec_from_name(fullname)

sys.meta_path.append(DatabaseImporter(connect_db(...)))
```

이제 그 임포터는 아마도 데이터베이스에서 임포트할 수 있는 모듈을 제공하겠지만, 메타데이터나 진입점은 제공하지 않습니다. 이 사용자 정의 임포터가 메타데이터를 제공하려면, [`DistributionFinder`](#importlib.metadata.DistributionFinder "importlib.metadata.DistributionFinder")도 구현해야 합니다:

```python
from importlib.metadata import DistributionFinder

class DatabaseImporter(DistributionFinder):
    ...

    def find_distributions(self, context=DistributionFinder.Context()):
        query = dict(name=context.name) if context.name else {}
        for dist_record in self.db.query_distributions(query):
            yield DatabaseDistribution(dist_record)
```

이렇게 하면, `query_distributions`는 데이터베이스가 제공하는 배포 중 쿼리와 일치하는 각각에 대한 레코드를 반환합니다. 예를 들어, `requests-1.0`이 데이터베이스에 있으면, `find_distributions`는 `Context(name='requests')`나 `Context(name=None)`에 대해 `DatabaseDistribution`을 산출합니다.

단순함을 위해, 이 예제는 `context.path`를 무시합니다. `path` 어트리뷰트의 기본값은 `sys.path`이며 검색에서 고려할 임포트 경로의 집합입니다. `DatabaseImporter`는 검색 경로를 전혀 신경 쓰지 않고도 작동할 수 있습니다. 임포터가 분할을 하지 않는다고 가정하면, “경로”는 무관합니다. `path`의 목적을 보여주려면, 예제는 `sys.path`/`PYTHONPATH`에 따라 동작이 달라지는 더 복잡한 `DatabaseImporter`를 보여줘야 합니다. 그 경우, `find_distributions`는 `context.path`를 존중하고 그 경로와 관련된 `Distribution`만 산출해야 합니다.

그러면 `DatabaseDistribution`은 다음과 같은 모습일 것입니다:

```python
class DatabaseDistribution(importlib.metadata.Distribution):
    def __init__(self, record):
        self.record = record

    def read_text(self, filename):
        """
        Read a file like "METADATA" for the current distribution.
        """
        if filename == "METADATA":
            return f"""Name: {self.record.name}
Version: {self.record.version}
"""
        if filename == "entry_points.txt":
            return "\n".join(
              f"""[{ep.group}]\n{ep.name}={ep.value}"""
              for ep in self.record.entry_points)

    def locate_file(self, path):
        raise RuntimeError("This distribution has no file system")
```

이 기본 구현은 `record`가 적절한 `.name`, `.version`, `.entry_points` 어트리뷰트를 제공한다고 가정할 때, `DatabaseImporter`가 제공하는 패키지에 대한 메타데이터와 진입점을 제공합니다.

`DatabaseDistribution`은 (`Distribution.files`에 필요한) `RECORD`와 같은 다른 메타데이터 파일을 제공하거나 `Distribution.files`의 구현을 재정의할 수도 있습니다. 더 많은 아이디어는 소스를 참조하세요.
