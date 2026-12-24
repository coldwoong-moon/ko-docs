<!-- 원문: https://docs.python.org/3.15/library/zipimport.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `zipimport` — Zip 저장소에서 모듈 임포트

**소스 코드:** [Lib/zipimport.py](https://github.com/python/cpython/tree/3.15/Lib/zipimport.py)

---

이 모듈은 ZIP 형식 아카이브에서 파이썬 모듈(`*.py`, `*.pyc`)과 패키지를 임포트하는 기능을 추가합니다. 보통 `zipimport` 모듈을 명시적으로 사용할 필요는 없습니다. ZIP 아카이브의 경로인 [`sys.path`](sys.md#sys.path "sys.path") 항목에 대해 내장 [`import`](../reference/simple_stmts.md#import) 메커니즘이 자동으로 사용합니다.

일반적으로, [`sys.path`](sys.md#sys.path "sys.path")는 문자열 디렉터리 이름의 리스트입니다. 이 모듈은 또한 `sys.path` 항목이 ZIP 파일 저장소를 명명하는 문자열이 될 수 있도록 합니다. ZIP 저장소에는 패키지 임포트를 지원하는 하위 디렉터리 구조가 포함될 수 있으며, 저장소 내의 경로를 지정하여 하위 디렉터리에서만 임포트 되도록 할 수 있습니다. 예를 들어, 경로 `example.zip/lib/`는 저장소 내의 `lib/` 서브 디렉터리에서만 임포트하도록 합니다.

어떤 파일이든 ZIP 저장소에 있을 수 있지만, 임포터는 `.py` 와 `.pyc` 파일에 대해서만 호출됩니다. 동적 모듈(`.pyd`, `.so`)의 ZIP 임포트는 허용되지 않습니다. 저장소에 `.py` 파일만 포함되어있으면, 파이썬은 해당 `.pyc` 파일을 추가하여 저장소를 수정하지 않습니다. 즉, ZIP 저장소에 `.pyc` 파일이 포함되어 있지 않으면, 임포트가 다소 느릴 수 있습니다.

버전 3.15에서 변경: Zstandard(*zstd*)로 압축된 zip 파일 항목이 지원됩니다.

버전 3.13에서 변경: ZIP64 를 지원합니다

버전 3.8에서 변경: 전에는, 저장소 주석이 포함된 ZIP 저장소는 지원되지 않았습니다.

더 보기

**[PKZIP Application Note](https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT)**
  사용된 형식과 알고리즘 저자인 Phil Katz의 ZIP 파일 형식에 관한 설명서.

**[PEP 273](https://peps.python.org/pep-0273/) - Zip 저장소에서 모듈 임포트**
  구현도 제공한 James C. Ahlstrom이 작성했습니다. 파이썬 2.3은 [**PEP 273**](https://peps.python.org/pep-0273/)의 명세를 따르지만, Just van Rossum이 작성한 구현을 사용하는데 [**PEP 302**](https://peps.python.org/pep-0302/)에 설명된 임포트 훅을 사용합니다.

**[`importlib`](importlib.md#module-importlib "importlib: The implementation of the import machinery.") - 임포트 장치의 구현**
  모든 임포터가 구현할 관련 프로토콜을 제공하는 패키지.

이 모듈은 예외를 정의합니다:

**exception zipimport.ZipImportError**
  zipimporter 객체가 발생시키는 예외. [`ImportError`](../builtins/exceptions.md#ImportError "ImportError")의 서브 클래스이므로, `ImportError`로도 잡힐 수 있습니다.

## zipimporter 객체

[`zipimporter`](#zipimport.zipimporter "zipimport.zipimporter")는 ZIP 파일을 임포트하는 클래스입니다.

**class zipimport.zipimporter(*archivepath*)**
  새로운 zipimporter 인스턴스를 만듭니다. *archivepath*는 ZIP 파일의 경로이거나, ZIP 파일 내의 특정 경로여야 합니다. 예를 들어, *archivepath* `foo/bar.zip/lib`는 ZIP 파일 `foo/bar.zip` 내의 `lib` 디렉터리에 있는 모듈을 찾습니다 (존재한다면).

  *archivepath*가 유효한 ZIP 저장소를 가리키지 않으면 [`ZipImportError`](#zipimport.ZipImportError "zipimport.ZipImportError")가 발생합니다.

  버전 3.12에서 변경: 3.10에서 폐지된 `find_loader()`와 `find_module()` 메서드가 이제 제거되었습니다. 대신 [`find_spec()`](#zipimport.zipimporter.find_spec "zipimport.zipimporter.find_spec")을 사용하세요.

  **create_module(*spec*)**
    기본 의미론을 명시적으로 요청하기 위해 [`None`](../builtins/constants.md#None "None")을 반환하는 [`importlib.abc.Loader.create_module()`](importlib.md#importlib.abc.Loader.create_module "importlib.abc.Loader.create_module")의 구현.

    버전 3.10에 추가.

  **exec_module(*module*)**
    [`importlib.abc.Loader.exec_module()`](importlib.md#importlib.abc.Loader.exec_module "importlib.abc.Loader.exec_module")의 구현.

    버전 3.10에 추가.

  **find_spec(*fullname*, *target=None*)**
    [`importlib.abc.PathEntryFinder.find_spec()`](importlib.md#importlib.abc.PathEntryFinder.find_spec "importlib.abc.PathEntryFinder.find_spec")의 구현.

    버전 3.10에 추가.

  **get_code(*fullname*)**
    지정된 모듈의 코드 객체를 반환합니다. 모듈을 임포트할 수 없으면 [`ZipImportError`](#zipimport.ZipImportError "zipimport.ZipImportError")를 발생시킵니다.

  **get_data(*pathname*)**
    *pathname*와 관련된 데이터를 반환합니다. 파일을 찾을 수 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

    버전 3.3에서 변경: [`IOError`](../builtins/exceptions.md#IOError "IOError") 를 발생시켜왔습니다, 이제 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 별칭입니다.

  **get_filename(*fullname*)**
    지정된 모듈이 임포트된다면 `__file__`이 설정될 값을 반환합니다. 모듈을 찾을 수 없으면 [`ZipImportError`](#zipimport.ZipImportError "zipimport.ZipImportError")를 발생시킵니다.

    버전 3.1에 추가.

  **get_source(*fullname*)**
    지정된 모듈의 소스 코드를 반환합니다. 모듈을 찾을 수 없으면 [`ZipImportError`](#zipimport.ZipImportError "zipimport.ZipImportError")를 발생시키고, 저장소에 모듈이 있지만, 소스가 없으면 [`None`](../builtins/constants.md#None "None")을 반환합니다.

  **is_package(*fullname*)**
    *fullname*으로 지정된 모듈이 패키지면 `True`를 반환합니다. 모듈을 찾을 수 없으면 [`ZipImportError`](#zipimport.ZipImportError "zipimport.ZipImportError")를 발생시킵니다.

  **invalidate_caches()**
    ZIP 아카이브 안에서 찾은 파일에 대한 정보의 내부 캐시를 비웁니다.

    버전 3.10에 추가.

  **archive**
    있을 수도 있는 하위 경로를 제외한, 임포터와 연결된 ZIP 파일의 파일 이름.

  **prefix**
    모듈이 검색되는 ZIP 파일 내의 하위 경로. ZIP 파일의 루트를 가리키는 zipimporter 객체에서는 빈 문자열입니다.

  [`archive`](#zipimport.zipimporter.archive "zipimport.zipimporter.archive")와 [`prefix`](#zipimport.zipimporter.prefix "zipimport.zipimporter.prefix") 어트리뷰트는, 슬래시로 결합 될 때, [`zipimporter`](#zipimport.zipimporter "zipimport.zipimporter") 생성자에 지정된 원래 *archivepath* 인자와 같습니다.

## 예제

다음은 ZIP 아카이브에서 모듈을 임포트하는 예입니다. `zipimport` 모듈이 명시적으로 사용되지 않음에 유의하세요.

```shell-session
$ unzip -l example_archive.zip
Archive:  example_archive.zip
  Length     Date   Time    Name
 --------    ----   ----    ----
     8467  01-01-00 12:30   example.py
 --------                   -------
     8467                   1 file
```

```pycon
>>> import sys
>>> # Add the archive to the front of the module search path
>>> sys.path.insert(0, 'example_archive.zip')
>>> import example
>>> example.__file__
'example_archive.zip/example.py'
```
