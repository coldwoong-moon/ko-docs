<!-- 원문: https://docs.python.org/3.15/library/shutil.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `shutil` — 고수준 파일 연산

**소스 코드:** [Lib/shutil.py](https://github.com/python/cpython/tree/3.15/Lib/shutil.py)

---

`shutil` 모듈은 파일과 파일 모음에 대한 여러 가지 고수준 연산을 제공합니다. 특히, 파일 복사와 삭제를 지원하는 함수가 제공됩니다. 개별 파일에 대한 연산에 대해서는, [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.") 모듈도 참조하세요.

경고

더 고수준의 파일 복사 함수([`shutil.copy()`](#shutil.copy "shutil.copy"), [`shutil.copy2()`](#shutil.copy2 "shutil.copy2"))조차도 모든 파일 메타 데이터를 복사할 수는 없습니다.

POSIX 플랫폼에서, 이는 ACL뿐만 아니라 파일 소유자와 그룹이 유실됨을 의미합니다. Mac OS에서는, 리소스 포크(resource fork)와 기타 메타 데이터가 사용되지 않습니다. 이는 리소스가 손실되고 파일 유형과 작성자 코드가 올바르지 않음을 의미합니다. 윈도우에서는, 파일 소유자, ACL 및 대체 데이터 스트림(alternate data streams)이 복사되지 않습니다.

## 디렉터리와 파일 연산

**shutil.copyfileobj(*fsrc*, *fdst*[, *length*])**
  [파일류 객체](../glossary.md#term-file-object) *fsrc*의 내용을 파일류 객체 *fdst*에 복사합니다. 주어지면, 정수 *length*는 버퍼 크기입니다. 특히, 음의 *length* 값은 청크 단위로 소스 데이터를 반복하지 않고 데이터를 복사하는 것을 의미합니다; 기본적으로 제어되지 않은 메모리 소비를 피하고자 데이터를 청크로 읽습니다. *fsrc* 객체의 현재 파일 위치가 0이 아니면, 현재 파일 위치에서 파일 끝까지의 내용만 복사됨에 유의하십시오.

  [`copyfileobj()`](#shutil.copyfileobj "shutil.copyfileobj")는 복사가 완료되었을 때 대상 스트림이 플러시 되었음을 보장하지 *않습니다*. 복사 연산이 완료되었을 때 대상에서 읽으려면(예를 들어, HTTP 스트림에서 복사된 임시 파일의 내용을 읽으려면), 대상 파일을 읽으려고 시도하기 전에 파일류 객체에서 [`flush()`](io.md#io.IOBase.flush "io.IOBase.flush")나 [`close()`](io.md#io.IOBase.close "io.IOBase.close")를 호출했는지 확인해야 합니다.

**shutil.copyfile(*src*, *dst*, *, *follow_symlinks=True*)**
  가능한 가장 효율적인 방법으로 이름이 *src* 인 파일의 내용을 (메타 데이터 없이) 이름이 *dst* 인 파일에 복사하고 *dst*를 반환합니다. *src*와 *dst*는 [경로류 객체](../glossary.md#term-path-like-object)나 문자열로 지정된 경로 이름입니다.

  *dst*는 완전한 대상 파일 이름이어야 합니다; 대상 디렉터리 경로를 허용하는 복사는 [`copy()`](#shutil.copy "shutil.copy")를 참조하십시오. *src*와 *dst*가 같은 파일을 지정하면, [`SameFileError`](#shutil.SameFileError "shutil.SameFileError")가 발생합니다.

  대상 위치는 쓰기 가능해야 합니다; 그렇지 않으면, [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외가 발생합니다. *dst*가 이미 존재하면, 교체됩니다. 문자나 블록 장치 및 파이프와 같은 특수 파일은 이 함수로 복사할 수 없습니다.

  *follow_symlinks*가 거짓이고 *src*가 심볼릭 링크이면, *src*가 가리키는 파일을 복사하는 대신 새 심볼릭 링크가 만들어집니다.

  인자 `src`, `dst`로 [감사 이벤트](sys.md#auditing) `shutil.copyfile`을 발생시킵니다.

  버전 3.3에서 변경: 예전에는 [`OSError`](../builtins/exceptions.md#OSError "OSError") 대신 [`IOError`](../builtins/exceptions.md#IOError "IOError")를 발생시켰습니다. *follow_symlinks* 인자가 추가되었습니다. 이제 *dst*를 반환합니다.

  버전 3.4에서 변경: [`Error`](#shutil.Error "shutil.Error") 대신 [`SameFileError`](#shutil.SameFileError "shutil.SameFileError")를 발생시킵니다. 후자는 전자의 서브 클래스라서, 이 변경은 이전 버전과 호환됩니다.

  버전 3.8에서 변경: 파일을 더 효율적으로 복사하기 위해 플랫폼별 빠른 복사(fast-copy) 시스템 호출을 내부적으로 사용할 수 있습니다. [플랫폼 의존적 효율적인 복사 연산](#shutil-platform-dependent-efficient-copy-operations) 섹션을 참조하십시오.

**exception shutil.SpecialFileError**
  이 예외는 [`copyfile()`](#shutil.copyfile "shutil.copyfile")이나 [`copytree()`](#shutil.copytree "shutil.copytree")가 이름 있는 파이프를 복사하려고 할 때 발생합니다.

  버전 2.7에 추가.

**exception shutil.SameFileError**
  이 예외는 [`copyfile()`](#shutil.copyfile "shutil.copyfile")의 소스와 대상이 같은 파일일 때 발생합니다.

  버전 3.4에 추가.

**shutil.copymode(*src*, *dst*, *, *follow_symlinks=True*)**
  *src*에서 *dst*로 권한 비트를 복사합니다. 파일 내용, 소유자 및 그룹은 영향을 받지 않습니다. *src*와 *dst*는 [경로류 객체](../glossary.md#term-path-like-object)나 문자열로 지정된 경로 이름입니다. *follow_symlinks*가 거짓이고 *src*와 *dst*가 모두 심볼릭 링크이면, [`copymode()`](#shutil.copymode "shutil.copymode")는 (가리키는 파일이 아니라) *dst* 자체의 모드를 수정하려고 시도합니다. 이 기능이 모든 플랫폼에서 사용 가능한 것은 아닙니다; 자세한 내용은 [`copystat()`](#shutil.copystat "shutil.copystat")을 참조하십시오. `copymode()`가 로컬 플랫폼에서 심볼릭 링크를 수정할 수 없고, 그렇게 하도록 요청받으면, 아무것도 하지 않고 반환합니다.

  인자 `src`, `dst`로 [감사 이벤트](sys.md#auditing) `shutil.copymode`를 발생시킵니다.

  버전 3.3에서 변경: *follow_symlinks* 인자가 추가되었습니다.

**shutil.copystat(*src*, *dst*, *, *follow_symlinks=True*)**
  권한 비트, 마지막 액세스 시간, 마지막 수정 시간 및 플래그를 *src*에서 *dst*로 복사합니다. 리눅스에서 [`copystat()`](#shutil.copystat "shutil.copystat")은 가능하면 “확장 어트리뷰트(extended attributes)”도 복사합니다. 파일 내용, 소유자 및 그룹은 영향을 받지 않습니다. *src*와 *dst*는 [경로류 객체](../glossary.md#term-path-like-object)나 문자열로 지정된 경로 이름입니다.

  *follow_symlinks*가 거짓이고 *src*와 *dst*가 모두 심볼릭 링크를 참조하면, [`copystat()`](#shutil.copystat "shutil.copystat")은 심볼릭 링크가 참조하는 파일이 아닌 심볼릭 링크 자체에 대해 작동합니다 - *src* 심볼릭 링크에서 정보를 읽고, *dst* 심볼릭 링크로 정보를 씁니다.

  참고

  모든 플랫폼이 심볼릭 링크를 검사하고 수정할 수 있는 기능을 제공하지는 않습니다. 파이썬 자체는 어떤 기능이 로컬에서 사용 가능한지 알려줄 수 있습니다.

  - `os.chmod in os.supports_follow_symlinks`가 `True`이면, [`copystat()`](#shutil.copystat "shutil.copystat")은 심볼릭 링크의 권한 비트를 수정할 수 있습니다.
  - `os.utime in os.supports_follow_symlinks`가 `True`이면, [`copystat()`](#shutil.copystat "shutil.copystat")은 심볼릭 링크의 마지막 액세스와 수정 시간을 수정할 수 있습니다.
  - `os.chflags in os.supports_follow_symlinks`가 `True`이면, [`copystat()`](#shutil.copystat "shutil.copystat")은 심볼릭 링크의 플래그를 수정할 수 있습니다. (`os.chflags`가 모든 플랫폼에서 사용 가능한 것은 아닙니다.)

  이 기능 중 일부나 전부를 사용할 수 없는 플랫폼에서, 심볼릭 링크를 수정하라는 요청을 하면, [`copystat()`](#shutil.copystat "shutil.copystat")은 가능한 모든 것들을 복사합니다. `copystat()`은 절대 실패를 반환하지 않습니다.

  자세한 내용은 [`os.supports_follow_symlinks`](os.md#os.supports_follow_symlinks "os.supports_follow_symlinks")를 참조하십시오.

  인자 `src`, `dst`로 [감사 이벤트](sys.md#auditing) `shutil.copystat`을 발생시킵니다.

  버전 3.3에서 변경: *follow_symlinks* 인자와 리눅스 확장 어트리뷰트 지원을 추가했습니다.

**shutil.copy(*src*, *dst*, *, *follow_symlinks=True*)**
  파일 *src*를 파일이나 디렉터리 *dst*에 복사합니다. *src*와 *dst*는 [경로류 객체](../glossary.md#term-path-like-object)나 문자열이어야 합니다. *dst*가 디렉터리를 지정하면, 파일은 *src*의 기본 파일명을 사용하여 *dst*로 복사됩니다. *dst*가 이미 존재하는 파일을 지정하면 대체됩니다. 새로 만든 파일의 경로를 반환합니다.

  *follow_symlinks*가 거짓이고, *src*가 심볼릭 링크이면, *dst*는 심볼릭 링크로 만들어집니다. *follow_symlinks*가 참이고 *src*가 심볼릭 링크이면, *dst*는 *src*가 참조하는 파일의 사본이 됩니다.

  [`copy()`](#shutil.copy "shutil.copy")는 파일 데이터와 파일의 권한 모드([`os.chmod()`](os.md#os.chmod "os.chmod")를 참조하십시오)를 복사합니다. 파일의 생성과 수정 시간과 같은 다른 메타 데이터는 유지되지 않습니다. 원본의 모든 파일 메타 데이터를 유지하려면 대신 [`copy2()`](#shutil.copy2 "shutil.copy2")를 사용하십시오.

  인자 `src`, `dst`로 [감사 이벤트](sys.md#auditing) `shutil.copyfile`을 발생시킵니다.

  인자 `src`, `dst`로 [감사 이벤트](sys.md#auditing) `shutil.copymode`를 발생시킵니다.

  버전 3.3에서 변경: *follow_symlinks* 인자가 추가되었습니다. 이제 새로 만든 파일의 경로를 반환합니다.

  버전 3.8에서 변경: 파일을 더 효율적으로 복사하기 위해 플랫폼별 빠른 복사(fast-copy) 시스템 호출을 내부적으로 사용할 수 있습니다. [플랫폼 의존적 효율적인 복사 연산](#shutil-platform-dependent-efficient-copy-operations) 섹션을 참조하십시오.

**shutil.copy2(*src*, *dst*, *, *follow_symlinks=True*)**
  [`copy2()`](#shutil.copy2 "shutil.copy2")가 파일 메타 데이터 보존도 시도한다는 점을 제외하고는 [`copy()`](#shutil.copy "shutil.copy")와 동일합니다.

  *follow_symlinks*가 거짓이고, *src*가 심볼릭 링크이면, [`copy2()`](#shutil.copy2 "shutil.copy2")는 *src* 심볼릭 링크의 모든 메타 데이터를 새로 만들어진 *dst* 심볼릭 링크로 복사하려고 시도합니다. 그러나, 이 기능이 모든 플랫폼에서 사용 가능한 것은 아닙니다. 이 기능의 일부나 전부를 사용할 수 없는 플랫폼에서, `copy2()`는 가능한 모든 메타 데이터를 보존합니다; `copy2()`는 파일 메타 데이터를 보존할 수 없다는 이유로 예외를 발생시키지 않습니다.

  [`copy2()`](#shutil.copy2 "shutil.copy2")는 [`copystat()`](#shutil.copystat "shutil.copystat")을 사용하여 파일 메타 데이터를 복사합니다. 심볼릭 링크 메타 데이터 수정을 위한 플랫폼 지원에 대한 자세한 정보는 `copystat()`을 참조하십시오.

  인자 `src`, `dst`로 [감사 이벤트](sys.md#auditing) `shutil.copyfile`을 발생시킵니다.

  인자 `src`, `dst`로 [감사 이벤트](sys.md#auditing) `shutil.copystat`을 발생시킵니다.

  버전 3.3에서 변경: *follow_symlinks* 인자를 추가하고, 확장 파일 시스템 어트리뷰트도 복사하려고 합니다 (현재 리눅스만 해당합니다). 이제 새로 만든 파일의 경로를 반환합니다.

  버전 3.8에서 변경: 파일을 더 효율적으로 복사하기 위해 플랫폼별 빠른 복사(fast-copy) 시스템 호출을 내부적으로 사용할 수 있습니다. [플랫폼 의존적 효율적인 복사 연산](#shutil-platform-dependent-efficient-copy-operations) 섹션을 참조하십시오.

**shutil.ignore_patterns(patterns*)**
  이 팩토리 함수는 [`copytree()`](#shutil.copytree "shutil.copytree")의 *ignore* 인자를 위한 콜러블 함수로 사용할 수 있는 함수를 만드는데, 제공된 glob 스타일 *patterns* 중 하나와 일치하는 파일과 디렉터리를 무시하도록 합니다. 아래 예를 참조하십시오.

**shutil.copytree(*src*, *dst*, *symlinks=False*, *ignore=None*, *copy_function=copy2*, *ignore_dangling_symlinks=False*, *dirs_exist_ok=False*)**
  *src*를 루트로 하는 전체 디렉터리 트리를 *dst*라는 디렉터리에 재귀적으로 복사하고 대상 디렉터리를 반환합니다. *dst*를 포함해야 하는 모든 중간 디렉터리도 기본적으로 생성됩니다.

  디렉터리의 권한과 시간은 [`copystat()`](#shutil.copystat "shutil.copystat")으로 복사되고, 개별 파일은 [`copy2()`](#shutil.copy2 "shutil.copy2")를 사용하여 복사됩니다.

  *symlinks*가 참이면, 소스 트리의 심볼릭 링크가 새 트리에서 심볼릭 링크로 표시되고 플랫폼이 허용하는 한 원래 링크의 메타 데이터가 복사됩니다; 거짓이거나 생략되면, 링크된 파일의 내용과 메타 데이터가 새 트리에 복사됩니다.

  *symlinks*가 거짓이면, 심볼릭 링크가 가리키는 파일이 존재하지 않으면, 복사 과정 종료 시 발생하는 [`Error`](#shutil.Error "shutil.Error") 예외의 에러 리스트에 예외가 추가됩니다. 이 예외를 침묵시키려면 선택적 *ignore_dangling_symlinks* 플래그를 참으로 설정할 수 있습니다. 이 옵션은 [`os.symlink()`](os.md#os.symlink "os.symlink")를 지원하지 않는 플랫폼에는 영향을 미치지 않음에 주목하십시오.

  *ignore*가 주어지면, [`copytree()`](#shutil.copytree "shutil.copytree")가 방문하는 디렉터리와 [`os.listdir()`](os.md#os.listdir "os.listdir")가 반환한 이 디렉터리 내용의 리스트를 인자로 수신하는 콜러블 이어야 합니다. `copytree()`는 재귀적으로 호출되기 때문에, 복사되는 디렉터리마다 *ignore* 콜러블이 한 번 호출됩니다. 콜러블은 현재 디렉터리에 상대적인 디렉터리와 파일 이름의 시퀀스를 반환해야 합니다 (즉, 두 번째 인자에 있는 항목의 부분집합); 이 이름들은 복사 과정에서 무시됩니다. [`ignore_patterns()`](#shutil.ignore_patterns "shutil.ignore_patterns")를 사용하여 glob 스타일 패턴을 기반으로 이름을 무시하는 콜러블을 만들 수 있습니다.

  예외가 발생하면, 이유 리스트와 함께 [`Error`](#shutil.Error "shutil.Error")가 발생합니다.

  *copy_function*이 제공되면, 각 파일을 복사하는 데 사용되는 콜러블 이어야 합니다. 소스 경로와 대상 경로를 인자로 호출됩니다. 기본적으로, [`copy2()`](#shutil.copy2 "shutil.copy2")가 사용되지만, 같은 서명을 지원하는 ([`copy()`](#shutil.copy "shutil.copy")와 같은) 모든 함수를 사용할 수 있습니다.

  *dirs_exist_ok*가 거짓(기본값)이고 *dst*가 이미 존재하면, [`FileExistsError`](../builtins/exceptions.md#FileExistsError "FileExistsError")가 발생합니다. *dirs_exist_ok*가 참이면, 복사 연산은 기존 디렉터리를 만나도 계속되고, *dst* 트리 안의 파일들은 *src* 트리의 해당하는 파일로 덮어써집니다.

  인자 `src`, `dst`로 [감사 이벤트](sys.md#auditing) `shutil.copytree`를 발생시킵니다.

  버전 3.2에서 변경: 사용자 정의 복사 함수를 제공할 수 있도록 *copy_function* 인자를 추가했습니다. *symlinks*가 거짓일 때 연결이 끊긴(dangling) 심볼릭 링크 에러를 침묵시키도록 *ignore_dangling_symlinks* 인자를 추가했습니다.

  버전 3.3에서 변경: *symlinks*가 거짓일 때 메타 데이터를 복사합니다. 이제 *dst*를 반환합니다.

  버전 3.8에서 변경: 파일을 더 효율적으로 복사하기 위해 플랫폼별 빠른 복사(fast-copy) 시스템 호출을 내부적으로 사용할 수 있습니다. [플랫폼 의존적 효율적인 복사 연산](#shutil-platform-dependent-efficient-copy-operations) 섹션을 참조하십시오.

  버전 3.8에서 변경: *dirs_exist_ok* 매개 변수를 추가했습니다.

**shutil.rmtree(*path*, *ignore_errors=False*, *onerror=None*, *, *onexc=None*, *dir_fd=None*)**
  전체 디렉터리 트리를 삭제합니다; *path*는 디렉터리를 가리켜야 합니다 (하지만 디렉터리에 대한 심볼릭 링크는 아닙니다). *ignore_errors*가 참이면, 삭제 실패로 인한 에러는 무시됩니다; 거짓이거나 생략되면, 이러한 에러는 *onexc*나 *onerror*로 지정된 처리기를 호출하여 처리하거나, 모두 생략하면 예외는 호출자에게 전파됩니다.

  *path*가 `'link/'`처럼 디렉터리에 대한 심볼릭 링크 뒤에 후행 경로 구분자가 오는 것이면, 운영 체제가 링크를 결정하므로, `rmtree()`는 그것이 가리키는 디렉터리의 내용을 삭제한 다음 *path* 자체를 제거하는 데 실패합니다. [`pathlib.Path`](pathlib.md#pathlib.Path "pathlib.Path")는 후행 구분자를 제거하므로, `rmtree(Path('link/'))`는 평소와 같이 링크를 거부합니다.

  이 함수는 [디렉터리 기술자에 상대적인 경로](os.md#dir-fd)를 지원할 수 있습니다.

  참고

  필요한 fd 기반 함수를 지원하는 플랫폼에서는 기본적으로 [`rmtree()`](#shutil.rmtree "shutil.rmtree")의 심볼릭 링크 공격 방지 버전이 사용됩니다. 다른 플랫폼에서는, `rmtree()` 구현이 심볼릭 링크 공격에 취약합니다: 적절한 타이밍과 상황에 따라, 공격자는 파일 시스템에서 심볼릭 링크를 조작하여 다른 방법으로는 액세스할 수 없는 파일을 삭제할 수 있습니다. 응용 프로그램은 [`rmtree.avoids_symlink_attacks`](#shutil.rmtree.avoids_symlink_attacks "shutil.rmtree.avoids_symlink_attacks") 함수 어트리뷰트를 사용하여 어떤 버전이 사용되는지 판별할 수 있습니다.

  *onexc*가 제공되면, 세 가지 매개 변수를 받아들이는 콜러블 이어야 합니다: *function*, *path* 및 *excinfo*.

  첫 번째 매개 변수 *function*은 예외를 발생시킨 함수입니다; 플랫폼과 구현에 따라 다릅니다. 두 번째 매개 변수 *path*는 *function*에 전달된 경로 이름입니다. 세 번째 매개 변수 *excinfo*는 발생한 예외입니다. *onexc*에 의해 발생한 예외는 포착되지 않습니다.

  폐지된 *onerror*는 *onexc*와 비슷하지만, 수신하는 세 번째 매개변수가 [`sys.exc_info()`](sys.md#sys.exc_info "sys.exc_info")가 반환하는 튜플이라는 점이 다릅니다.

  더 보기

  읽기 전용 파일이 포함된 디렉터리 트리의 제거를 처리하는 예는 [rmtree 예](#shutil-rmtree-example)를 참조하세요.

  인자 `path`, `dir_fd`로 [감사 이벤트](sys.md#auditing) `shutil.rmtree`를 발생시킵니다.

  버전 3.3에서 변경: 플랫폼이 fd 기반 함수를 지원하면 자동으로 사용되는 심볼릭 링크 공격 방지 버전을 추가했습니다.

  버전 3.8에서 변경: 윈도우에서, 정션(junction)을 제거하기 전에 더는 디렉터리 정션의 내용을 삭제하지 않습니다.

  버전 3.11에서 변경: *dir_fd* 매개 변수를 추가했습니다.

  버전 3.12에서 변경: *onexc* 매개변수가 추가되었고, *onerror*가 폐지되었습니다.

  버전 3.13에서 변경: `rmtree()`는 이제 최상위 경로를 제외한 모든 경로에 대해 [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError") 예외를 무시합니다. [`OSError`](../builtins/exceptions.md#OSError "OSError")와 `OSError`의 서브 클래스 이외의 예외는 이제 항상 호출자에게 전파됩니다.

  **rmtree.avoids_symlink_attacks**
    현재 플랫폼과 구현이 [`rmtree()`](#shutil.rmtree "shutil.rmtree")의 심볼릭 링크 공격 방지 버전을 제공하는지를 나타냅니다. 현재 이것은 fd 기반 디렉터리 액세스 함수를 지원하는 플랫폼에서만 참입니다.

    버전 3.3에 추가.

**shutil.move(*src*, *dst*, *copy_function=copy2*)**
  파일이나 디렉터리(*src*)를 다른 위치로 재귀적으로 옮기고 대상을 반환합니다.

  대상이 기존 디렉터리이거나 디렉터리를 가리키는 심볼릭 링크면, *src*가 해당 디렉터리 내로 이동됩니다. 해당 디렉터리 내의 대상 경로는 이미 존재해서는 안 됩니다.

  *dst*가 이미 존재하지만, 디렉터리가 아니면, [`os.rename()`](os.md#os.rename "os.rename") 의미에 따라 덮어쓸 수 있습니다.

  *src*와 대상이 같은 파일 시스템에 있으면 내부적으로 [`os.rename()`](os.md#os.rename "os.rename")이 우선 사용됩니다. [`OSError`](../builtins/exceptions.md#OSError "OSError")로 인해 `os.rename()`이 실패하는 경우(예를 들어 사용자가 대상 파일에 대한 쓰기 권한은 있지만 그 부모 디렉터리에 대한 쓰기 권한은 없는 경우), 이 메서드는 *copy_function*을 사용하는 것으로 대체합니다. 이 경우 *src*는 *copy_function*을 사용하여 대상으로 복사된 다음 제거됩니다.

  심볼릭 링크의 경우, *src*의 대상을 가리키는 새 심볼릭 링크가 대상 안에 또는 대상으로서 만들어지고, *src*는 제거됩니다.

  *copy_function*이 제공되면, *src*와 대상 두 개의 인자를 취하는 콜러블 이어야 하며, [`os.rename()`](os.md#os.rename "os.rename")을 사용할 수 없을 때 *src*를 대상으로 복사하는 데 사용됩니다. 소스가 디렉터리이면, [`copytree()`](#shutil.copytree "shutil.copytree")가 호출되고 *copy_function*을 전달합니다. 기본 *copy_function*은 [`copy2()`](#shutil.copy2 "shutil.copy2")입니다. *copy_function*으로 [`copy()`](#shutil.copy "shutil.copy")를 사용하면 메타 데이터를 복사하지 않는 비용을 지불하는 대신 메타 데이터도 복사할 때 실패하는 이동이 성공할 수 있습니다.

  인자 `src`, `dst`로 [감사 이벤트](sys.md#auditing) `shutil.move`를 발생시킵니다.

  버전 3.3에서 변경: 외부 파일 시스템에 대한 명시적 심볼릭 링크 처리를 추가하여, GNU **mv**의 동작에 맞게 조정했습니다. 이제 *dst*를 반환합니다.

  버전 3.5에서 변경: *copy_function* 키워드 인자를 추가했습니다.

  버전 3.8에서 변경: 파일을 더 효율적으로 복사하기 위해 플랫폼별 빠른 복사(fast-copy) 시스템 호출을 내부적으로 사용할 수 있습니다. [플랫폼 의존적 효율적인 복사 연산](#shutil-platform-dependent-efficient-copy-operations) 섹션을 참조하십시오.

  버전 3.9에서 변경: *src*와 *dst* 모두에 대해 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**shutil.disk_usage(*path*)**
  지정된 경로(path)에 대한 디스크 사용량 통계를 *total*, *used* 및 *free* 어트리뷰트를 갖는 [네임드 튜플](../glossary.md#term-named-tuple)로 반환합니다. 이들은 바이트 단위의 총, 사용된, 여유 공간의 양입니다. *path*는 파일이나 디렉터리일 수 있습니다.

  참고

  유닉스 파일 시스템에서, *path*는 **마운트된** 파일 시스템 파티션 안의 경로를 가리켜야 합니다. 이러한 플랫폼에서, CPython은 마운트되지 않은 파일 시스템에서 디스크 사용량 정보를 가져오려고 시도하지 않습니다.

  버전 3.3에 추가.

  버전 3.8에서 변경: 윈도우에서, *path*는 이제 파일이나 디렉터리일 수 있습니다.

  [가용성](intro.md#availability): Unix, Windows.

**shutil.chown(*path*, *user=None*, *group=None*, *, *dir_fd=None*, *follow_symlinks=True*)**
  주어진 *path*의 소유자 *user* 및/또는 *group*을 변경합니다.

  *user*는 시스템 사용자 이름이나 uid 일 수 있습니다; *group*도 마찬가지입니다. 최소한 하나의 인자가 필요합니다.

  하부 함수인 [`os.chown()`](os.md#os.chown "os.chown")도 참조하십시오.

  인자 `path`, `user`, `group`으로 [감사 이벤트](sys.md#auditing) `shutil.chown`을 발생시킵니다.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

  버전 3.13에서 변경: *dir_fd* 와 *follow_symlinks* 매개 변수가 추가되었습니다.

**shutil.which(*cmd*, *mode=os.F_OK | os.X_OK*, *path=None*)**
  주어진 *cmd*가 호출되면 실행될 실행 파일의 경로를 반환합니다. 아무런 *cmd*도 호출되지 않을 것이라면, `None`을 반환합니다.

  *mode*는 [`os.access()`](os.md#os.access "os.access")에 전달되는 권한 마스크입니다, 기본적으로 파일이 존재하고 실행 가능한지를 판단합니다.

  *path*는 조회할 디렉터리를 [`os.pathsep`](os.md#os.pathsep "os.pathsep")으로 구분하여 지정하는 “`PATH` 문자열”입니다. *path*가 지정되지 않으면, [`os.environ`](os.md#os.environ "os.environ")에서 `PATH` 환경 변수를 읽으며, 설정되어 있지 않으면 [`os.defpath`](os.md#os.defpath "os.defpath")로 대체합니다.

  *cmd*가 디렉터리 구성 요소를 포함하면, `which()`는 지정된 경로만 직접 확인하고 *path*나 시스템의 `PATH` 환경 변수에 나열된 디렉터리는 검색하지 않습니다.

  윈도우에서, *mode*가 `os.X_OK`를 포함하지 않으면 현재 디렉터리가 *path*의 앞에 추가됩니다. *mode*가 `os.X_OK`를 포함하면, 윈도우 API `NeedCurrentDirectoryForExePathW`를 참고하여 현재 디렉터리를 *path*의 앞에 추가해야 하는지 결정합니다. 실행 파일을 찾을 때 현재 작업 디렉터리를 참고하지 않도록 하려면: 환경 변수 `NoDefaultCurrentDirectoryInExePath`를 설정하십시오.

  또한 윈도우에서, `PATHEXT` 환경 변수는 확장자가 포함되지 않은 명령을 해석하는 데 사용됩니다. 예를 들어, `shutil.which("python")`을 호출하면, [`which()`](#shutil.which "shutil.which")는 `PATHEXT`를 검색하여 *path* 디렉터리에서 `python.exe`를 찾아야 한다는 것을 알 수 있습니다. 예를 들어, 윈도우에서:

  ```python
  >>> shutil.which("python")
  'C:\\Python33\\python.EXE'
  ```

  이는 *cmd*가 디렉터리 구성 요소를 포함하는 경로일 때도 적용됩니다:

  ```python
  >>> shutil.which("C:\\Python33\\python")
  'C:\\Python33\\python.EXE'
  ```

  버전 3.3에 추가.

  버전 3.8에서 변경: 이제 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 형을 받아들입니다. *cmd* 형이 `bytes`이면 결과 형도 `bytes`입니다.

  버전 3.12에서 변경: 윈도우에서, *mode*가 `os.X_OK`를 포함하고 WinAPI `NeedCurrentDirectoryForExePathW(cmd)`가 거짓이면 현재 디렉터리가 더는 검색 경로의 앞에 추가되지 않으며, 그렇지 않으면 현재 디렉터리가 이미 검색 경로에 있더라도 앞에 추가됩니다; 이제 *cmd*가 디렉터리 구성 요소를 포함하거나 `PATHEXT`에 있는 확장자로 끝날 때도 `PATHEXT`가 사용됩니다; 그리고 이제 확장자가 없는 파일 이름도 찾을 수 있습니다.

**exception shutil.Error**
  다중 파일 연산 중에 발생한 예외들을 수집하는 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 서브 클래스. [`copytree()`](#shutil.copytree "shutil.copytree")의 경우, 예외 인자는 3-튜플 (*srcname*, *dstname*, *exception*)의 리스트입니다.

### 플랫폼 의존적 효율적인 복사 연산

파이썬 3.8부터, 파일 복사를 수반하는 모든 함수([`copyfile()`](#shutil.copyfile "shutil.copyfile"), [`copy()`](#shutil.copy "shutil.copy"), [`copy2()`](#shutil.copy2 "shutil.copy2"), [`copytree()`](#shutil.copytree "shutil.copytree") 및 [`move()`](#shutil.move "shutil.move"))는 파일을 더 효율적으로 복사하기 위해 플랫폼별 “빠른 복사(fast-copy)” 시스템 호출을 사용할 수 있습니다 ([bpo-33671](https://bugs.python.org/issue?@action=redirect&bpo=33671)을 참조하십시오). “빠른 복사”는 복사 연산이 커널 내에서 발생하여, “`outfd.write(infd.read())`”와 같이 파이썬에서 사용자 공간 버퍼 사용을 피함을 의미합니다.

macOS에서는 [fcopyfile](http://www.manpagez.com/man/3/copyfile/)이 (메타 데이터가 아닌) 파일 내용을 복사하는 데 사용됩니다.

리눅스에서는 [`os.copy_file_range()`](os.md#os.copy_file_range "os.copy_file_range")나 [`os.sendfile()`](os.md#os.sendfile "os.sendfile")이 사용됩니다.

솔라리스에서는 [`os.sendfile()`](os.md#os.sendfile "os.sendfile")이 사용됩니다.

윈도우에서 [`shutil.copyfile()`](#shutil.copyfile "shutil.copyfile")은 더 큰 기본 버퍼 크기(64 KiB 대신 1 MiB)를 사용하며, [`shutil.copyfileobj()`](#shutil.copyfileobj "shutil.copyfileobj")의 [`memoryview()`](../builtins/stdtypes.md#memoryview "memoryview") 기반 변형이 사용되는데, 이는 여전히 루프에서 읽고 씁니다. 윈도우에서 [`shutil.copy2()`](#shutil.copy2 "shutil.copy2")는 가장 효율적인 방법이고 쓰기 시 복사(copy-on-write)를 지원하며 메타 데이터를 보존하는 네이티브 `CopyFile2` 호출을 사용합니다.

고속 복사 연산이 실패하고 대상 파일에 아무런 데이터도 기록되지 않았으면 shutil은 내부적으로 덜 효율적인 [`copyfileobj()`](#shutil.copyfileobj "shutil.copyfileobj") 함수를 사용하는 것으로 조용히 대체합니다.

버전 3.8에서 변경.

버전 3.14에서 변경: 솔라리스는 이제 [`os.sendfile()`](os.md#os.sendfile "os.sendfile")을 사용합니다.

버전 3.14에서 변경: 지원되는 리눅스 파일 시스템에서 [`os.copy_file_range()`](os.md#os.copy_file_range "os.copy_file_range")를 통해 쓰기 시 복사(copy-on-write)나 서버 측 복사가 내부적으로 사용될 수 있습니다.

### copytree 예

[`ignore_patterns()`](#shutil.ignore_patterns "shutil.ignore_patterns") 도우미를 사용하는 예:

```python
from shutil import copytree, ignore_patterns

copytree(source, destination, ignore=ignore_patterns('*.pyc', 'tmp*'))
```

이것은 `.pyc` 파일과 이름이 `tmp`로 시작하는 파일이나 디렉터리를 제외한 모든 것을 복사합니다.

로깅 호출을 추가하기 위해 *ignore* 인자를 사용하는 또 다른 예:

```python
from shutil import copytree
import logging

def _logpath(path, names):
    logging.info('Working in %s', path)
    return []   # 아무것도 무시되지 않습니다

copytree(source, destination, ignore=_logpath)
```

### rmtree 예

이 예는 윈도우에서 일부 파일에 읽기 전용 비트가 설정된 디렉터리 트리를 삭제하는 방법을 보여줍니다. onexc 콜백을 사용하여 읽기 전용 비트를 지우고 삭제를 다시 시도합니다. 후속 실패는 전파됩니다.

```python
import os, stat
import shutil

def remove_readonly(func, path, _):
    "읽기 전용 비트를 지우고 삭제를 다시 시도합니다"
    os.chmod(path, stat.S_IWRITE)
    func(path)

shutil.rmtree(directory, onexc=remove_readonly)
```

## 아카이브 연산

버전 3.2에 추가.

버전 3.5에서 변경: *xztar* 형식에 대한 지원이 추가되었습니다.

압축 및 아카이브 된 파일을 만들고 읽는 고수준 유틸리티도 제공됩니다. 이들은 [`zipfile`](zipfile.md#module-zipfile "zipfile: Read and write ZIP-format archive files.")과 [`tarfile`](tarfile.md#module-tarfile "tarfile: Read and write tar-format archive files.") 모듈에 의존합니다.

**shutil.make_archive(*base_name*, *format*[, *root_dir*[, *base_dir*[, *verbose*[, *dry_run*[, *owner*[, *group*[, *logger*]]]]]]])**
  아카이브 파일(가령 zip이나 tar)을 만들고 이름을 반환합니다.

  *base_name*은 만들 파일의 이름을 지정하는 문자열이나 [경로류 객체](../glossary.md#term-path-like-object)이며, 경로를 포함하지만 포맷별 확장자는 제외합니다.

  *format*은 아카이브 포맷입니다: “zip” ([`zlib`](zlib.md#module-zlib "zlib: Low-level interface to compression and decompression routines compatible with gzip.") 모듈을 사용할 수 있으면), “tar”, “gztar” (`zlib` 모듈을 사용할 수 있으면), “bztar” ([`bz2`](bz2.md#module-bz2 "bz2: Interfaces for bzip2 compression and decompression.") 모듈을 사용할 수 있으면), “xztar” ([`lzma`](lzma.md#module-lzma "lzma: A Python wrapper for the liblzma compression library.") 모듈을 사용할 수 있으면), 또는 “zstdtar” ([`compression.zstd`](compression.zstd.md#module-compression.zstd "compression.zstd: Low-level interface to compression and decompression routines in the zstd library.") 모듈을 사용할 수 있으면) 중 하나입니다.

  *root_dir*은 아카이브의 루트 디렉터리가 될 디렉터리를 지정하는 문자열이나 [경로류 객체](../glossary.md#term-path-like-object)이며, 아카이브의 모든 경로는 이것에 상대적입니다; 예를 들어, 일반적으로 아카이브를 만들기 전에 *root_dir*로 chdir 합니다.

  *base_dir*은 아카이빙을 시작할 디렉터리를 지정하는 문자열이나 [경로류 객체](../glossary.md#term-path-like-object)입니다; 즉 *base_dir*은 아카이브에 있는 모든 파일과 디렉터리의 공통 접두사가 됩니다. *base_dir*은 *root_dir*에 상대적으로 제공되어야 합니다. *base_dir*과 *root_dir*을 함께 사용하는 방법은 [base_dir을 사용한 아카이브 예](#shutil-archiving-example-with-basedir)을 참조하세요.

  *root_dir*과 *base_dir*은 모두 현재 디렉터리가 기본값입니다.

  *dry_run*이 참이면, 아카이브가 만들어지지 않지만, 실행될 연산이 *logger*에 로그 됩니다.

  tar 아카이브를 만들 때 *owner와 *group*이 사용됩니다. 기본적으로, 현재 소유자와 그룹을 사용합니다.

  *logger*는 [**PEP 282**](https://peps.python.org/pep-0282/)와 호환되는 객체여야 합니다, 일반적으로 [`logging.Logger`](logging.md#logging.Logger "logging.Logger")의 인스턴스.

  *verbose* 인자는 사용되지 않으며 폐지되었습니다.

  인자 `base_name`, `format`, `root_dir`, `base_dir`로 [감사 이벤트](sys.md#auditing) `shutil.make_archive`를 발생시킵니다.

  참고

  [`register_archive_format()`](#shutil.register_archive_format "shutil.register_archive_format")으로 등록된 사용자 정의 아카이버가 *root_dir* 인자를 지원하지 않으면 이 함수는 스레드 안전하지 않습니다. 이 경우 아카이빙을 수행하기 위해 프로세스의 현재 작업 디렉터리를 임시로 *root_dir*로 변경합니다.

  버전 3.8에서 변경: `format="tar"`로 만들어진 아카이브에 기존 GNU 형식 대신 최신 pax (POSIX.1-2001) 형식이 사용됩니다.

  버전 3.10.6에서 변경: 이 함수는 이제 표준 `.zip`과 tar 아카이브를 만드는 동안 스레드 안전합니다.

  버전 3.15에서 변경: *base_name*, *root_dir* 및 *base_dir*에 대해 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**shutil.get_archive_formats()**
  아카이브에 지원되는 형식의 리스트를 반환합니다. 반환된 시퀀스의 각 요소는 튜플 `(name, description)`입니다.

  기본적으로 `shutil`은 다음 포맷을 제공합니다:

  - *zip*: ZIP 파일 ([`zlib`](zlib.md#module-zlib "zlib: Low-level interface to compression and decompression routines compatible with gzip.") 모듈을 사용할 수 있으면).
  - *tar*: 압축되지 않은 tar 파일. 새 아카이브에 POSIX.1-2001 pax 형식을 사용합니다.
  - *gztar*: gzip 된 tar 파일 ([`zlib`](zlib.md#module-zlib "zlib: Low-level interface to compression and decompression routines compatible with gzip.") 모듈을 사용할 수 있으면).
  - *bztar*: bzip2 된 tar 파일 ([`bz2`](bz2.md#module-bz2 "bz2: Interfaces for bzip2 compression and decompression.") 모듈을 사용할 수 있으면).
  - *xztar*: xz 된 tar 파일 ([`lzma`](lzma.md#module-lzma "lzma: A Python wrapper for the liblzma compression library.") 모듈을 사용할 수 있으면).
  - *zstdtar*: Zstandard로 압축된 tar 파일 ([`compression.zstd`](compression.zstd.md#module-compression.zstd "compression.zstd: Low-level interface to compression and decompression routines in the zstd library.") 모듈을 사용할 수 있으면).

  [`register_archive_format()`](#shutil.register_archive_format "shutil.register_archive_format")을 사용하여, 새 형식을 등록하거나 기존 형식에 대해 여러분 자신의 아카이버를 제공할 수 있습니다.

**shutil.register_archive_format(*name*, *function*[, *extra_args*[, *description*]])**
  *name* 형식을 위한 아카이버를 등록합니다.

  *function*은 아카이브를 만드는 데 사용될 콜러블입니다. 콜러블은 만들 파일의 *base_name*을 받고, 이어서 아카이빙을 시작할 *base_dir*(기본값은 [`os.curdir`](os.md#os.curdir "os.curdir"))을 받습니다. 추가 인자는 키워드 인자로 전달됩니다: *owner*, *group*, *dry_run* 및 *logger*([`make_archive()`](#shutil.make_archive "shutil.make_archive")에 전달된 대로).

  *function*의 사용자 정의 어트리뷰트 `function.supports_root_dir`이 `True`로 설정되어 있으면, *root_dir* 인자가 키워드 인자로 전달됩니다. 그렇지 않으면 *function*을 호출하기 전에 프로세스의 현재 작업 디렉터리가 임시로 *root_dir*로 변경됩니다. 이 경우 [`make_archive()`](#shutil.make_archive "shutil.make_archive")는 스레드 안전하지 않습니다.

  주어지면, *extra_args*는 아카이버 콜러블이 사용될 때 추가 키워드 인자로 사용되는 `(name, value)` 쌍의 시퀀스입니다.

  *description*은 아카이버 목록을 반환하는 [`get_archive_formats()`](#shutil.get_archive_formats "shutil.get_archive_formats")에서 사용됩니다. 기본값은 빈 문자열입니다.

  버전 3.12에서 변경: *root_dir* 인자를 지원하는 함수들에 대한 지원이 추가되었습니다.

**shutil.unregister_archive_format(*name*)**
  지원되는 형식 리스트에서 *name* 아카이브 형식을 제거합니다.

**shutil.unpack_archive(*filename*[, *extract_dir*[, *format*[, *filter*]]])**
  아카이브를 풉니다. *filename*은 아카이브의 전체 경로입니다.

  *extract_dir*은 아카이브가 풀리는 대상 디렉터리의 이름입니다. 제공되지 않으면, 현재 작업 디렉터리가 사용됩니다.

  *format*은 아카이브 포맷입니다: “zip”, “tar”, “gztar”, “bztar”, “xztar” 또는 “zstdtar” 중 하나입니다. 또는 [`register_unpack_format()`](#shutil.register_unpack_format "shutil.register_unpack_format")으로 등록된 다른 포맷일 수 있습니다. 제공되지 않으면, [`unpack_archive()`](#shutil.unpack_archive "shutil.unpack_archive")는 아카이브 파일 이름 확장자를 사용하여 해당 확장자에 대해 등록된 언패커가 있는지 확인합니다. 찾지 못하면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  키워드 전용 *filter* 인자는 하부 언패킹 함수에 전달됩니다. zip 파일의 경우, *filter*는 허용되지 않습니다. tar 파일의 경우, tar와 유닉스류 파일 시스템에 특정한 기능을 사용하지 않는 한 `'data'`(파이썬 3.14부터 기본값)를 사용하는 것이 좋습니다. (자세한 내용은 [추출 필터](tarfile.md#tarfile-extraction-filter)를 참조하세요.)

  인자 `filename`, `extract_dir`, `format`으로 [감사 이벤트](sys.md#auditing) `shutil.unpack_archive`를 발생시킵니다.

  경고

  사전 검사 없이 신뢰할 수 없는 출처의 아카이브를 절대 추출하지 마십시오. *extract_dir* 인자에 지정된 경로 바깥에 파일이 만들어질 수 있습니다. 예를 들어, 절대 파일 이름이나 “..” 구성 요소가 포함된 파일 이름을 가진 멤버가 있는 경우입니다.

  파이썬 3.14부터, 두 내장 포맷(zip과 tar 파일)의 기본값은 이러한 보안 문제 중 가장 위험한 것을 방지하지만, 의도하지 않은 *모든* 동작을 방지하지는 않습니다. tar 관련 자세한 내용은 [추가 검증을 위한 힌트](tarfile.md#tarfile-further-verification) 섹션을 읽으십시오.

  버전 3.7에서 변경: *filename*과 *extract_dir*에 대해 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.12에서 변경: *filter* 인자를 추가했습니다.

**shutil.register_unpack_format(*name*, *extensions*, *function*[, *extra_args*[, *description*]])**
  아카이브 해제기를 등록합니다. *name*은 형식의 이름이고 *extensions*는 형식에 해당하는 확장자의 리스트입니다, 가령 Zip 파일의 경우 `.zip`.

  *function*은 아카이브를 푸는 데 사용되는 콜러블입니다. 콜러블은 다음을 받습니다:

  - 아카이브의 경로, 위치 인자로;
  - 아카이브를 추출해야 하는 디렉터리, 위치 인자로;
  - [`unpack_archive()`](#shutil.unpack_archive "shutil.unpack_archive")에 제공된 경우, *filter* 키워드 인자;
  - *extra_args*로 지정된 `(name, value)` 튜플의 시퀀스인 추가 키워드 인자.

  *description*은 형식을 설명하기 위해 제공될 수 있으며, [`get_unpack_formats()`](#shutil.get_unpack_formats "shutil.get_unpack_formats") 함수에 의해 반환됩니다.

**shutil.unregister_unpack_format(*name*)**
  아카이브 해제 형식을 등록 취소합니다. *name*은 형식의 이름입니다.

**shutil.get_unpack_formats()**
  아카이브 해제를 위해 등록된 모든 형식의 리스트를 반환합니다. 반환된 시퀀스의 각 요소는 튜플 `(name, extensions, description)`입니다.

  기본적으로 `shutil`은 다음 포맷을 제공합니다:

  - *zip*: ZIP 파일 (압축된 파일의 해제는 해당 모듈을 사용할 수 있을 때만 작동합니다).
  - *tar*: 압축되지 않은 tar 파일.
  - *gztar*: gzip 된 tar 파일 ([`zlib`](zlib.md#module-zlib "zlib: Low-level interface to compression and decompression routines compatible with gzip.") 모듈을 사용할 수 있으면).
  - *bztar*: bzip2 된 tar 파일 ([`bz2`](bz2.md#module-bz2 "bz2: Interfaces for bzip2 compression and decompression.") 모듈을 사용할 수 있으면).
  - *xztar*: xz 된 tar 파일 ([`lzma`](lzma.md#module-lzma "lzma: A Python wrapper for the liblzma compression library.") 모듈을 사용할 수 있으면).
  - *zstdtar*: Zstandard로 압축된 tar 파일 ([`compression.zstd`](compression.zstd.md#module-compression.zstd "compression.zstd: Low-level interface to compression and decompression routines in the zstd library.") 모듈을 사용할 수 있으면).

  [`register_unpack_format()`](#shutil.register_unpack_format "shutil.register_unpack_format")을 사용하여, 새 형식을 등록하거나 기존 형식에 대한 여러분 자신의 아카이브 해제기를 제공할 수 있습니다.

### 아카이브 예

이 예에서는, 사용자의 `.ssh` 디렉터리에 있는 모든 파일을 포함하는 gzip 된 tar 파일 아카이브를 만듭니다:

```python
>>> from shutil import make_archive
>>> import os
>>> archive_name = os.path.expanduser(os.path.join('~', 'myarchive'))
>>> root_dir = os.path.expanduser(os.path.join('~', '.ssh'))
>>> make_archive(archive_name, 'gztar', root_dir)
'/Users/tarek/myarchive.tar.gz'
```

결과 아카이브에는 다음이 포함됩니다:

```shell-session
$ tar -tzvf /Users/tarek/myarchive.tar.gz
drwx------ tarek/staff       0 2010-02-01 16:23:40 ./
-rw-r--r-- tarek/staff     609 2008-06-09 13:26:54 ./authorized_keys
-rwxr-xr-x tarek/staff      65 2008-06-09 13:26:54 ./config
-rwx------ tarek/staff     668 2008-06-09 13:26:54 ./id_dsa
-rwxr-xr-x tarek/staff     609 2008-06-09 13:26:54 ./id_dsa.pub
-rw------- tarek/staff    1675 2008-06-09 13:26:54 ./id_rsa
-rw-r--r-- tarek/staff     397 2008-06-09 13:26:54 ./id_rsa.pub
-rw-r--r-- tarek/staff   37192 2010-02-06 18:23:10 ./known_hosts
```

### *base_dir*을 사용한 아카이브 예

이 예에서는, [위의 예](#shutil-archiving-example)와 유사하게, [`make_archive()`](#shutil.make_archive "shutil.make_archive")를 사용하는 방법을 보여 주지만, 이번에는 *base_dir*을 사용합니다. 이제 다음 디렉터리 구조가 있습니다:

```shell-session
$ tree tmp
tmp
└── root
    └── structure
        ├── content
            └── please_add.txt
        └── do_not_add.txt
```

최종 아카이브에는, `please_add.txt`가 포함되어야 하지만, `do_not_add.txt`는 포함되지 않아야 합니다. 따라서 다음을 사용합니다:

```python
>>> from shutil import make_archive
>>> import os
>>> archive_name = os.path.expanduser(os.path.join('~', 'myarchive'))
>>> make_archive(
...     archive_name,
...     'tar',
...     root_dir='tmp/root',
...     base_dir='structure/content',
... )
'/Users/tarek/myarchive.tar'
```

결과 아카이브에 파일을 나열하면 다음과 같습니다:

```shell-session
$ python -m tarfile -l /Users/tarek/myarchive.tar
structure/content/
structure/content/please_add.txt
```

## 출력 터미널의 크기 조회하기

**shutil.get_terminal_size(*fallback=(columns, lines)*)**
  터미널 창의 크기를 가져옵니다.

  두 차원 각각에 대해, 환경 변수 `COLUMNS`와 `LINES`가 각각 확인됩니다. 변수가 정의되고 값이 양의 정수이면 사용됩니다.

  `COLUMNS`나 `LINES`가 정의되지 않으면 (이것이 일반적입니다), [`os.get_terminal_size()`](os.md#os.get_terminal_size "os.get_terminal_size")를 호출하여 [`sys.__stdout__`](sys.md#sys.__stdout__ "sys.__stdout__")에 연결된 터미널을 조회합니다.

  시스템이 조회를 지원하지 않거나, 터미널에 연결되어 있지 않기 때문에 터미널 크기를 성공적으로 조회할 수 없으면, `fallback` 매개 변수에 제공된 값이 사용됩니다. `fallback`의 기본값은 많은 터미널 에뮬레이터에서 사용하는 기본 크기인 `\ (80, 24)`입니다.

  반환된 값은 [`os.terminal_size`](os.md#os.terminal_size "os.terminal_size") 형의 네임드 튜플입니다.

  참조: The Single UNIX Specification, Version 2, [Other Environment Variables](https://pubs.opengroup.org/onlinepubs/7908799/xbd/envvar.html#tag_002_003).

  버전 3.3에 추가.

  버전 3.11에서 변경: `fallback` 값은 [`os.get_terminal_size()`](os.md#os.get_terminal_size "os.get_terminal_size")가 0을 반환하는 경우에도 사용됩니다.
