<!-- 원문: https://docs.python.org/3.15/library/importlib.resources.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `importlib.resources` – 패키지 자원 읽기, 열기 및 액세스

**소스 코드:** [Lib/importlib/resources/__init__.py](https://github.com/python/cpython/tree/3.15/Lib/importlib/resources/__init__.py)

---

버전 3.7에 추가.

이 모듈은 파이썬의 임포트 시스템을 활용하여 *패키지*에 들어 있는 *자원*에 액세스할 수 있게 해줍니다.

“자원(resources)”은 파이썬에서 모듈이나 패키지와 연관된 파일류 자원입니다. 자원은 패키지에 직접 포함되거나, 그 패키지에 포함된 서브 디렉터리 안에 있거나, 패키지 밖의 모듈 옆에 있을 수 있습니다. 자원은 텍스트일 수도 있고 바이너리일 수도 있습니다. 결과적으로, 패키지의 파이썬 모듈 소스(.py), 컴파일 산출물(pycache), 설치 산출물(디렉터리에 있는 [`예약된 파일명`](os.path.md#os.path.isreserved "os.path.isreserved") 등)은 기술적으로 사실상 그 패키지의 자원입니다. 그러나 실제로 자원은 주로 패키지 작성자가 특별히 노출한, 파이썬이 아닌 산출물입니다.

자원은 바이너리 모드나 텍스트 모드로 열거나 읽을 수 있습니다.

자원은 대략 디렉터리 안의 파일과 비슷하지만, 이것은 단지 비유일 뿐임을 명심해야 합니다. 자원과 패키지는 파일 시스템에 물리적 파일과 디렉터리로 존재할 필요가 **없습니다**. 예를 들어, 패키지와 그 자원은 [`zipimport`](zipimport.md#module-zipimport "zipimport: Support for importing Python modules from ZIP archives.")를 사용하여 zip 파일에서 임포트할 수 있습니다.

경고

`importlib.resources`는 내장 [`open()`](../builtins/functions.md#open "open") 함수와 같은 보안 모델을 따릅니다. 이 모듈의 함수에 신뢰할 수 없는 입력을 전달하는 것은 안전하지 않습니다.

참고

이 모듈의 독립 실행형 백포트는 [importlib.resources 사용하기](https://importlib-resources.readthedocs.io/en/latest/using.html)와 [pkg_resources에서 importlib.resources로 마이그레이션하기](https://importlib-resources.readthedocs.io/en/latest/migration.html)에 대한 자세한 정보를 제공합니다.

자원 읽기를 지원하려는 [`로더`](importlib.md#importlib.abc.Loader "importlib.abc.Loader")는 [`importlib.resources.abc.ResourceReader`](importlib.resources.abc.md#importlib.resources.abc.ResourceReader "importlib.resources.abc.ResourceReader")가 지정하는 대로 `get_resource_reader(fullname)` 메서드를 구현해야 합니다.

**class importlib.resources.Anchor**
  자원의 앵커를 나타내며, [`모듈 객체`](types.md#types.ModuleType "types.ModuleType")이거나 문자열로 된 모듈 이름입니다. `Union[str, ModuleType]`으로 정의됩니다.

**importlib.resources.files(*anchor: [Anchor](#importlib.resources.Anchor "importlib.resources.Anchor") | [None](../builtins/constants.md#None "None") = None*)**
  자원 컨테이너(디렉터리를 생각하세요)와 그 자원(파일을 생각하세요)을 나타내는 [`Traversable`](importlib.resources.abc.md#importlib.resources.abc.Traversable "importlib.resources.abc.Traversable") 객체를 반환합니다. Traversable은 다른 컨테이너(서브 디렉터리를 생각하세요)를 포함할 수 있습니다.

  *anchor*는 선택적인 [`Anchor`](#importlib.resources.Anchor "importlib.resources.Anchor")입니다. 앵커가 패키지이면, 자원은 그 패키지에서 결정됩니다. 모듈이면, 자원은 그 모듈의 옆(같은 패키지나 패키지 루트)에서 결정됩니다. 앵커가 생략되면, 호출자의 모듈이 사용됩니다.

  버전 3.9에 추가.

  버전 3.12에서 변경: *package* 매개변수의 이름이 *anchor*로 변경되었습니다. *package*는 여전히 받아들여졌지만, 폐지되었습니다.

  버전 3.15에서 변경: *package* 매개변수가 완전히 제거되었습니다. *anchor*는 이제 패키지가 아닌 모듈일 수 있으며, 생략하면 호출자의 모듈이 기본값이 됩니다. *package*는 파이썬 3.15부터 더 이상 받아들여지지 않습니다. 이전 버전의 파이썬과 호환되는 인터페이스를 위해서는 앵커를 위치 인자로 전달하거나 `importlib_resources >= 5.10`을 사용하는 것을 고려하세요.

**importlib.resources.as_file(*traversable*)**
  보통 [`importlib.resources.files()`](#importlib.resources.files "importlib.resources.files")에서 온, 파일이나 디렉터리를 나타내는 [`Traversable`](importlib.resources.abc.md#importlib.resources.abc.Traversable "importlib.resources.abc.Traversable") 객체가 주어지면, [`with`](../reference/compound_stmts.md#with) 문에서 사용할 컨텍스트 관리자를 반환합니다. 컨텍스트 관리자는 [`pathlib.Path`](pathlib.md#pathlib.Path "pathlib.Path") 객체를 제공합니다.

  컨텍스트 관리자를 종료하면 자원이 예를 들어 zip 파일에서 추출될 때 만들어진 임시 파일이나 디렉터리가 정리됩니다.

  Traversable 메서드(`read_text` 등)로 충분하지 않고 파일 시스템의 실제 파일이나 디렉터리가 필요할 때 `as_file`을 사용하세요.

  버전 3.9에 추가.

  버전 3.12에서 변경: 디렉터리를 나타내는 *traversable*에 대한 지원이 추가되었습니다.

## 함수형 API

단순화되고 이전 버전과 호환되는 도우미 집합을 사용할 수 있습니다. 이들은 한 번의 함수 호출로 일반적인 연산을 할 수 있게 해줍니다.

다음의 모든 함수에 대해:

- *anchor*는 [`files()`](#importlib.resources.files "importlib.resources.files")에서처럼 [`Anchor`](#importlib.resources.Anchor "importlib.resources.Anchor")입니다. `files`에서와 달리, 생략할 수 없습니다.
- *path_names*는 앵커에 상대적인, 자원 경로 이름의 구성 요소입니다. 예를 들어, `info.txt`라는 이름의 자원에서 텍스트를 가져오려면, 다음을 사용하세요:

  ```python
  importlib.resources.read_text(my_module, "info.txt")
  ```

  [`Traversable.joinpath`](importlib.resources.abc.md#importlib.resources.abc.Traversable "importlib.resources.abc.Traversable")와 마찬가지로, 개별 구성 요소는 경로 구분자로 슬래시(`/`)를 사용해야 합니다. 예를 들어, 다음은 동등합니다:

  ```python
  importlib.resources.read_binary(my_module, "pics/painting.png")
  importlib.resources.read_binary(my_module, "pics", "painting.png")
  ```

  하위 호환성 때문에, 텍스트를 읽는 함수는 여러 *path_names*가 주어지면 명시적인 *encoding* 인자가 필요합니다. 예를 들어, `info/chapter1.txt`의 텍스트를 가져오려면, 다음을 사용하세요:

  ```python
  importlib.resources.read_text(my_module, "info", "chapter1.txt",
                                encoding='utf-8')
  ```

**importlib.resources.open_binary(*anchor*, path_names*)**
  이름 붙은 자원을 바이너리 읽기용으로 엽니다.

  *anchor*와 *path_names*에 대한 자세한 내용은 [소개](#importlib-resources-functional)를 참조하세요.

  이 함수는 [`BinaryIO`](typing.md#typing.BinaryIO "typing.BinaryIO") 객체, 즉 읽기용으로 열린 바이너리 스트림을 반환합니다.

  이 함수는 대략 다음과 동등합니다:

  ```python
  files(anchor).joinpath(*path_names).open('rb')
  ```

  버전 3.13에서 변경: 여러 *path_names*를 받아들입니다.

**importlib.resources.open_text(*anchor*, path_names*, *encoding='utf-8'*, *errors='strict'*)**
  이름 붙은 자원을 텍스트 읽기용으로 엽니다. 기본적으로, 내용을 엄격한 UTF-8로 읽습니다.

  *anchor*와 *path_names*에 대한 자세한 내용은 [소개](#importlib-resources-functional)를 참조하세요. *encoding*과 *errors*는 내장 [`open()`](../builtins/functions.md#open "open")에서와 같은 의미입니다.

  하위 호환성 때문에, 여러 *path_names*가 있으면 *encoding* 인자를 명시적으로 제공해야 합니다. 이 제한은 파이썬 3.15에서 제거될 예정입니다.

  이 함수는 [`TextIO`](typing.md#typing.TextIO "typing.TextIO") 객체, 즉 읽기용으로 열린 텍스트 스트림을 반환합니다.

  이 함수는 대략 다음과 동등합니다:

  ```python
  files(anchor).joinpath(*path_names).open('r', encoding=encoding)
  ```

  버전 3.13에서 변경: 여러 *path_names*를 받아들입니다. *encoding*과 *errors*는 키워드 인자로 제공해야 합니다.

**importlib.resources.read_binary(*anchor*, path_names*)**
  이름 붙은 자원의 내용을 읽어 [`bytes`](../builtins/stdtypes.md#bytes "bytes")로 반환합니다.

  *anchor*와 *path_names*에 대한 자세한 내용은 [소개](#importlib-resources-functional)를 참조하세요.

  이 함수는 대략 다음과 동등합니다:

  ```python
  files(anchor).joinpath(*path_names).read_bytes()
  ```

  버전 3.13에서 변경: 여러 *path_names*를 받아들입니다.

**importlib.resources.read_text(*anchor*, path_names*, *encoding='utf-8'*, *errors='strict'*)**
  이름 붙은 자원의 내용을 읽어 [`str`](../builtins/stdtypes.md#str "str")로 반환합니다. 기본적으로, 내용을 엄격한 UTF-8로 읽습니다.

  *anchor*와 *path_names*에 대한 자세한 내용은 [소개](#importlib-resources-functional)를 참조하세요. *encoding*과 *errors*는 내장 [`open()`](../builtins/functions.md#open "open")에서와 같은 의미입니다.

  하위 호환성 때문에, 여러 *path_names*가 있으면 *encoding* 인자를 명시적으로 제공해야 합니다. 이 제한은 파이썬 3.15에서 제거될 예정입니다.

  이 함수는 대략 다음과 동등합니다:

  ```python
  files(anchor).joinpath(*path_names).read_text(encoding=encoding)
  ```

  버전 3.13에서 변경: 여러 *path_names*를 받아들입니다. *encoding*과 *errors*는 키워드 인자로 제공해야 합니다.

**importlib.resources.path(*anchor*, path_names*)**
  *resource*의 경로를 실제 파일 시스템 경로로 제공합니다. 이 함수는 [`with`](../reference/compound_stmts.md#with) 문에서 사용할 컨텍스트 관리자를 반환합니다. 컨텍스트 관리자는 [`pathlib.Path`](pathlib.md#pathlib.Path "pathlib.Path") 객체를 제공합니다.

  컨텍스트 관리자를 종료하면, 예를 들어 자원을 zip 파일에서 추출해야 할 때 만들어진 임시 파일이 정리됩니다.

  예를 들어, [`stat()`](pathlib.md#pathlib.Path.stat "pathlib.Path.stat") 메서드에는 실제 파일 시스템 경로가 필요하며, 다음과 같이 사용할 수 있습니다:

  ```python
  with importlib.resources.path(anchor, "resource.txt") as fspath:
      result = fspath.stat()
  ```

  *anchor*와 *path_names*에 대한 자세한 내용은 [소개](#importlib-resources-functional)를 참조하세요.

  이 함수는 대략 다음과 동등합니다:

  ```python
  as_file(files(anchor).joinpath(*path_names))
  ```

  버전 3.13에서 변경: 여러 *path_names*를 받아들입니다.

**importlib.resources.is_resource(*anchor*, path_names*)**
  이름 붙은 자원이 존재하면 `True`, 그렇지 않으면 `False`를 반환합니다. 이 함수는 디렉터리를 자원으로 간주하지 않습니다.

  *anchor*와 *path_names*에 대한 자세한 내용은 [소개](#importlib-resources-functional)를 참조하세요.

  이 함수는 대략 다음과 동등합니다:

  ```python
  files(anchor).joinpath(*path_names).is_file()
  ```

  버전 3.13에서 변경: 여러 *path_names*를 받아들입니다.

**importlib.resources.contents(*anchor*, path_names*)**
  패키지나 경로 안의 이름 붙은 항목들에 대한 이터러블을 반환합니다. 이 이터러블은 자원(예를 들어 파일)과 자원이 아닌 것(예를 들어 디렉터리)의 이름을 [`str`](../builtins/stdtypes.md#str "str")로 반환합니다. 이터러블은 서브 디렉터리로 재귀하지 않습니다.

  *anchor*와 *path_names*에 대한 자세한 내용은 [소개](#importlib-resources-functional)를 참조하세요.

  이 함수는 대략 다음과 동등합니다:

  ```python
  for resource in files(anchor).joinpath(*path_names).iterdir():
      yield resource.name
  ```

  버전 3.11부터 폐지됨: 위와 같은 `iterdir()`을 선호하세요. 결과를 더 많이 제어할 수 있고 기능이 더 풍부합니다.
