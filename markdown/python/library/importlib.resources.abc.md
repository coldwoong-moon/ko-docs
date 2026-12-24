<!-- 원문: https://docs.python.org/3.15/library/importlib.resources.abc.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `importlib.resources.abc`: 리소스를 위한 추상 베이스 클래스

**소스 코드:** [Lib/importlib/resources/abc.py](https://github.com/python/cpython/tree/3.15/Lib/importlib/resources/abc.py)

---

버전 3.11에 추가.

**class importlib.resources.abc.ResourceReader**
  *TraversableResources 로 대체되었습니다*

  *리소스(resources)*를 읽을 수 있는 기능을 제공하는 [추상 베이스 클래스](../glossary.md#term-abstract-base-class).

  이 ABC의 관점에서, *리소스(resource)*는 패키지 내에 제공되는 바이너리 아티팩트(artifact)입니다. 일반적으로 이것은 패키지의 `__init__.py` 파일 옆에 있는 데이터 파일 같은 것입니다. 이 클래스의 목적은 이러한 데이터 파일에 대한 액세스를 추상화하여 패키지와 해당 데이터 파일이 예를 들어 zip 파일에 있는지 파일 시스템에 저장되어 있는지가 중요하지 않도록 만드는 것입니다.

  이 클래스의 모든 메서드에서, *resource* 인자는 개념적으로 단지 파일 이름을 나타내는 [경로류 객체](../glossary.md#term-path-like-object)가 될 것으로 기대됩니다. 이는 *resource* 인자에 서브 디렉터리 경로가 포함되지 않아야 함을 의미합니다. 판독기(reader)가 읽으려는 패키지의 위치가 “디렉터리”의 역할을 하기 때문입니다. 따라서 디렉터리와 파일 이름에 대한 은유는 각각 패키지와 리소스입니다. 이것은 또한 이 클래스의 인스턴스가 (잠재적으로 여러 패키지나 모듈을 나타내는 대신) 특정 패키지와 직접적으로 연관될 것으로 기대되는 이유입니다.

  리소스 읽기를 지원하려는 로더는 이 ABC의 인터페이스를 구현하는 객체를 반환하는 `get_resource_reader(fullname)`이라는 메서드를 제공해야 합니다. fullname으로 지정된 모듈이 패키지가 아니면, 이 메서드는 [`None`](../builtins/constants.md#None "None")을 반환해야 합니다. 이 ABC와 호환되는 객체는 지정된 모듈이 패키지일 때만 반환해야 합니다.

  버전 3.12부터 폐지됨: 대신 [`importlib.resources.abc.TraversableResources`](#importlib.resources.abc.TraversableResources "importlib.resources.abc.TraversableResources")을 사용하십시오.

  **abstractmethod open_resource(*resource*)**
    *resource*의 바이너리 읽기를 위해 열린 [파일류 객체](../glossary.md#term-file-like-object)를 반환합니다.

    리소스를 찾을 수 없으면, [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError") 가 발생합니다.

  **abstractmethod resource_path(*resource*)**
    *resource*에 대한 파일 시스템 경로를 반환합니다.

    리소스가 파일 시스템에 구체적으로 존재하지 않으면, [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError") 가 발생합니다.

  **abstractmethod is_resource(*path*)**
    명명된 *path*를 리소스로 간주하면 `True`를 반환합니다. *path*가 존재하지 않으면 [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError")가 발생합니다.

    버전 3.10에서 변경: 인자 *name*의 이름이 *path*로 변경되었습니다.

  **abstractmethod contents()**
    패키지 내용에 대한 문자열의 [이터러블](../glossary.md#term-iterable)을 반환합니다. 이터레이터가 반환한 모든 이름이 실제 리소스일 필요는 없음에 유의하십시오, 예를 들어 [`is_resource()`](#importlib.resources.abc.ResourceReader.is_resource "importlib.resources.abc.ResourceReader.is_resource")가 거짓인 이름을 반환하는 것이 허용됩니다.

    리소스가 아닌 이름이 반환되도록 하는 것은 패키지와 그것의 리소스가 저장되는 방법이 사전에 알려졌고 리소스가 아닌 이름이 유용한 상황을 허용하기 위함입니다. 예를 들어, 패키지와 리소스가 파일 시스템에 저장되어있는 것으로 알려졌을 때 해당 서브 디렉터리 이름을 직접 사용할 수 있도록 서브 디렉터리 이름 반환이 허용됩니다.

    추상 메서드는 항목이 없는 이터러블을 반환합니다.

**class importlib.resources.abc.Traversable**
  디렉터리를 탐색하고 파일을 여는 데 적합한 [`pathlib.Path`](pathlib.md#pathlib.Path "pathlib.Path") 메서드의 부분집합이 있는 객체.

  파일 시스템에 있는 객체의 표현을 얻으려면, [`importlib.resources.as_file()`](importlib.resources.md#importlib.resources.as_file "importlib.resources.as_file")을 사용하세요.

  **name**
    추상. 부모 참조가 없는 이 객체의 기본 이름.

  **abstractmethod iterdir()**
    self에 있는 Traversable 객체를 산출합니다.

  **abstractmethod is_dir()**
    self가 디렉터리이면 `True`를 반환합니다.

  **abstractmethod is_file()**
    self가 파일이면 `True`를 반환합니다.

  **abstractmethod joinpath(pathsegments*)**
    *pathsegments*에 따라 디렉터리를 탐색하고 결과를 `Traversable`로 반환합니다.

    각 *pathsegments* 인자는 슬래시(`/`, `posixpath.sep`)로 구분된 여러 이름을 포함할 수 있습니다. 예를 들어, 다음은 동등합니다:

    ```python
    files.joinpath('subdir', 'subsuddir', 'file.txt')
    files.joinpath('subdir/subsuddir/file.txt')
    ```

    일부 `Traversable` 구현은 최신 버전의 프로토콜로 갱신되지 않았을 수 있다는 점에 유의하세요. 이러한 구현과의 호환성을 위해, `joinpath`를 호출할 때마다 경로 구분자가 없는 단일 인자를 제공하세요. 예를 들면:

    ```python
    files.joinpath('subdir').joinpath('subsubdir').joinpath('file.txt')
    ```

    버전 3.11에서 변경: `joinpath`는 여러 *pathsegments*를 받아들이며, 이 세그먼트는 경로 구분자로 슬래시를 포함할 수 있습니다. 이전에는, 단일 *child* 인자만 받아들였습니다.

  **abstractmethod __truediv__(*child*)**
    self에 있는 Traversable 자식을 반환합니다. `joinpath(child)`와 동등합니다.

  **abstractmethod open(*mode='r'*, args*, *kwargs*)**
    *mode*는 텍스트나 바이너리로 열기 위해 ‘r’ 또는 ‘rb’일 수 있습니다. 읽기에 적합한 핸들을 반환합니다 ([`pathlib.Path.open`](pathlib.md#pathlib.Path.open "pathlib.Path.open")과 같습니다).

    텍스트로 열 때는, [`io.TextIOWrapper`](io.md#io.TextIOWrapper "io.TextIOWrapper")가 받아들이는 것과 같은 인코딩 매개변수를 받아들입니다.

  **read_bytes()**
    self의 내용을 바이트열로 읽습니다.

  **read_text(*encoding=None*)**
    self의 내용을 텍스트로 읽습니다.

**class importlib.resources.abc.TraversableResources**
  [`importlib.resources.files()`](importlib.resources.md#importlib.resources.files "importlib.resources.files") 인터페이스를 제공할 수 있는 리소스 리더를 위한 추상 베이스 클래스. [`ResourceReader`](#importlib.resources.abc.ResourceReader "importlib.resources.abc.ResourceReader")를 서브클래싱하고 `ResourceReader`의 추상 메서드에 대한 구상 구현을 제공합니다. 따라서, `TraversableResources`를 제공하는 모든 로더는 `ResourceReader`도 제공합니다.

  리소스 읽기를 지원하려는 로더는 이 인터페이스를 구현해야 합니다.

  **abstractmethod files()**
    로드된 패키지에 대한 [`importlib.resources.abc.Traversable`](#importlib.resources.abc.Traversable "importlib.resources.abc.Traversable") 객체를 반환합니다.
