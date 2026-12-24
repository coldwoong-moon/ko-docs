<!-- 원문: https://docs.python.org/3.15/library/os.path.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `os.path` — 일반적인 경로명 조작

**소스 코드:** [Lib/genericpath.py](https://github.com/python/cpython/tree/3.15/Lib/genericpath.py), [Lib/posixpath.py](https://github.com/python/cpython/tree/3.15/Lib/posixpath.py) (POSIX용) 및 [Lib/ntpath.py](https://github.com/python/cpython/tree/3.15/Lib/ntpath.py) (윈도우용)

---

이 모듈은 경로명에 유용한 함수를 구현합니다. 파일을 읽거나 쓰려면 [`open()`](../builtins/functions.md#open "open")을 참조하고, 파일 시스템에 액세스하려면 [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.") 모듈을 참조하십시오. 경로 매개 변수는 문자열, 바이트열 또는 [`os.PathLike`](os.md#os.PathLike "os.PathLike") 프로토콜을 구현하는 모든 객체로 전달할 수 있습니다.

유닉스 셸과 달리, 파이썬은 어떤 *자동* 경로 확장도 수행하지 않습니다. [`expanduser()`](#os.path.expanduser "os.path.expanduser")와 [`expandvars()`](#os.path.expandvars "os.path.expandvars")와 같은 함수는 응용 프로그램이 셸과 같은 경로 확장을 원할 때 명시적으로 호출할 수 있습니다. ([`glob`](glob.md#module-glob "glob: Unix shell style pathname pattern expansion.") 모듈도 참조하십시오.)

더 보기

[`pathlib`](pathlib.md#module-pathlib "pathlib: Object-oriented filesystem paths") 모듈은 고수준의 경로 객체를 제공합니다.

참고

이 모든 함수는 매개 변수가 모두 바이트열 객체이거나 모두 문자열 객체인 것만 허락합니다. 경로나 파일 이름이 반환되면, 결과는 같은 형의 객체입니다.

참고

운영 체제마다 경로 이름 규칙이 다르기 때문에, 표준 라이브러리에는 이 모듈의 여러 버전이 있습니다. `os.path` 모듈은 항상 파이썬이 실행 중인 운영 체제에 적합한 경로 모듈이며, 따라서 로컬 경로에 사용할 수 있습니다. 하지만, *항상* 다른 형식 중 하나인 경로를 조작하려면 개별 모듈을 임포트 해서 사용할 수도 있습니다. 이들은 모두 같은 인터페이스를 갖습니다:

- 유닉스 스타일 경로를 위한 `posixpath`
- 윈도우 경로를 위한 `ntpath`

버전 3.8에서 변경: [`exists()`](#os.path.exists "os.path.exists"), [`lexists()`](#os.path.lexists "os.path.lexists"), [`isdir()`](#os.path.isdir "os.path.isdir"), [`isfile()`](#os.path.isfile "os.path.isfile"), [`islink()`](#os.path.islink "os.path.islink") 및 [`ismount()`](#os.path.ismount "os.path.ismount")는 이제 OS 수준에서 표현할 수 없는 문자나 바이트를 포함하는 경로에 대해 예외를 발생시키는 대신 `False`를 반환합니다.

**os.path.abspath(*path*)**
  경로명 *path*의 정규화된 절대 버전을 반환합니다. 대부분의 플랫폼에서, 이는 `normpath(join(os.getcwd(), path))`를 호출하는 것과 동등합니다.

  윈도우에서는 운영 체제가 경로를 정규화하므로, 결과가 `normpath(join(os.getcwd(), path))`와 다를 수 있습니다. 드라이브 상대 경로는 지정된 드라이브의 현재 디렉터리를 기준으로 결정되며, 드라이브 문자는 대문자가 됩니다. 후행 점과 공백은 제거됩니다. 예를 들면:

  ```python
  >>> os.path.abspath('c:spam')
  'C:\\Temp\\spam'
  >>> os.path.abspath('c:/temp/spam. . .')
  'c:\\temp\\spam'
  ```

  더 보기

  [`os.path.join()`](#os.path.join "os.path.join")과 [`os.path.normpath()`](#os.path.normpath "os.path.normpath").

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.basename(*path*, */*)**
  경로명 *path*의 기본 이름을 반환합니다. 이것은 *path*를 함수 [`split()`](#os.path.split "os.path.split")에 전달하여 반환된 쌍의 두 번째 요소입니다. 이 함수의 결과는 유닉스 **basename** 프로그램과 다름에 유의하십시오; `'/foo/bar/'`에 대해 **basename**은 `'bar'`를 반환하고, [`basename()`](#os.path.basename "os.path.basename") 함수는 빈 문자열(`''`)을 반환합니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.commonpath(*paths*)**
  이터러블 *paths*에 있는 각 경로명의 가장 긴 공통 하위 경로(sub-path)를 반환합니다. *paths*에 절대 경로명과 상대 경로명이 모두 있거나, *paths*가 다른 드라이브에 있거나, *paths*가 비어 있으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다. [`commonprefix()`](#os.path.commonprefix "os.path.commonprefix")와 달리, 유효한 경로를 반환합니다.

  버전 3.5에 추가.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)의 시퀀스를 받아들입니다.

  버전 3.13에서 변경: 이제 시퀀스뿐만 아니라 모든 이터러블을 전달할 수 있습니다.

**os.path.commonprefix(*list*, */*)**
  *list*에 있는 모든 문자열의 접두사인 가장 긴 문자열 접두사(문자 단위로 취합니다)를 반환합니다. *list*가 비어 있으면, 빈 문자열(`''`)을 반환합니다.

  경고

  이 함수는 한 번에 한 문자씩 작업하므로 유효하지 않은 경로를 반환할 수 있습니다. **공통 경로 접두사**가 필요하다면, 이 함수에 구현된 알고리즘은 안전하지 않습니다. 공통 경로 접두사를 찾으려면 [`commonpath()`](#os.path.commonpath "os.path.commonpath")를 사용하세요.

  ```python
  >>> os.path.commonprefix(['/usr/lib', '/usr/local/lib'])
  '/usr/l'

  >>> os.path.commonpath(['/usr/lib', '/usr/local/lib'])
  '/usr'
  ```

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.15부터 폐지됨: 경로 접두사의 경우 [`os.path.commonpath()`](#os.path.commonpath "os.path.commonpath")를 위해 폐지되었습니다. [`os.path.commonprefix()`](#os.path.commonprefix "os.path.commonprefix") 함수는 이름과 모듈이 오해를 불러일으키기 때문에 폐지됩니다. 이 함수는 경로 조작에 관한 모듈에 포함되어 있음에도 불구하고 경로 접두사에 사용하기에 안전하지 않으며, 이는 이 함수를 사용하여 파이썬 프로그램에 실수로 경로 탐색 취약점을 도입하기 쉽다는 것을 의미합니다.

**os.path.dirname(*path*, */*)**
  경로명 *path*의 디렉터리 이름을 반환합니다. 이것은 *path*를 함수 [`split()`](#os.path.split "os.path.split")에 전달하여 반환된 쌍의 첫 번째 요소입니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.exists(*path*)**
  *path*가 기존 경로나 열린 파일 기술자를 참조하면 `True`를 반환합니다. 깨진 심볼릭 링크에 대해서는 `False`를 반환합니다. 일부 플랫폼에서, *path*가 물리적으로 존재하더라도, 요청된 파일에 대해 [`os.stat()`](os.md#os.stat "os.stat")을 실행할 권한이 없으면 이 함수는 `False`를 반환할 수 있습니다.

  버전 3.3에서 변경: *path*는 이제 정수가 될 수 있습니다: 열린 파일 기술자이면 `True`가 반환되고, 그렇지 않으면 `False`가 반환됩니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.lexists(*path*)**
  *path*가 깨진 심볼릭 링크를 포함하여 기존 경로를 참조하면 `True`를 반환합니다. [`os.lstat()`](os.md#os.lstat "os.lstat")이 없는 플랫폼에서 [`exists()`](#os.path.exists "os.path.exists")와 동등합니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.expanduser(*path*)**
  유닉스와 윈도우에서, `~`나 `~user`의 초기 구성 요소가 해당 *사용자*의 홈 디렉터리로 치환된 인자를 반환합니다.

  유닉스에서, 초기 `~`는 환경 변수 `HOME`이 설정되어 있다면 그것으로 치환됩니다; 그렇지 않으면 현재 사용자의 홈 디렉터리가 내장 모듈 [`pwd`](pwd.md#module-pwd "pwd: The password database (getpwnam() and friends).")를 통해 비밀번호 디렉터리에서 조회됩니다. 초기 `~user`는 비밀번호 디렉터리에서 직접 조회됩니다.

  윈도우에서, `USERPROFILE`이 설정되었으면 이것이 사용됩니다, 그렇지 않으면 `HOMEPATH`와 `HOMEDRIVE`의 조합이 사용됩니다. 초기 `~user`는 현재 사용자의 홈 디렉터리의 마지막 디렉터리 구성 요소가 `USERNAME`과 일치하는지 확인하고, 일치하면 교체하는 방식으로 처리됩니다.

  확장이 실패하거나 경로가 물결표로 시작하지 않으면, 경로는 변경되지 않은 상태로 반환됩니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.8에서 변경: 더는 윈도우에서 `HOME`을 사용하지 않습니다.

**os.path.expandvars(*path*)**
  환경 변수로 확장된 인자를 반환합니다. `$name`이나 `${name}` 형식의 부분 문자열이 환경 변수 *name*의 값으로 치환됩니다. 잘못된 변수 이름과 존재하지 않는 변수에 대한 참조는 변경되지 않고 남습니다.

  윈도우에서, `$name`과 `${name}` 외에 `%name%` 확장이 지원됩니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.getatime(*path*, */*)**
  *path*의 마지막 액세스 시간을 반환합니다. 반환 값은 에포크(epoch) 이후 초 수를 나타내는 부동 소수점 숫자입니다 ([`time`](time.md#module-time "time: Time access and conversions.") 모듈을 참조하십시오). 파일이 없거나 액세스할 수 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

**os.path.getmtime(*path*, */*)**
  *path*를 마지막으로 수정한 시간을 반환합니다. 반환 값은 에포크(epoch) 이후 초 수를 나타내는 부동 소수점 숫자입니다 ([`time`](time.md#module-time "time: Time access and conversions.") 모듈을 참조하십시오). 파일이 없거나 액세스할 수 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.getctime(*path*, */*)**
  시스템의 ctime을 반환하는데, 일부 시스템(가령 유닉스)에서는 마지막 메타 데이터 변경 시간이고, 다른 시스템(가령 윈도우)에서는 *path* 생성 시간입니다. 반환 값은 에포크(epoch) 이후 초 수를 나타내는 부동 소수점 숫자입니다 ([`time`](time.md#module-time "time: Time access and conversions.") 모듈을 참조하십시오). 파일이 없거나 액세스할 수 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.getsize(*path*, */*)**
  *path*의 크기를 바이트 단위로 반환합니다. 파일이 없거나 액세스할 수 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.isabs(*path*, */*)**
  *path*가 절대 경로명이면 `True`를 반환합니다. 유닉스에서는 슬래시로 시작하고, 윈도우에서는 두 개의 (역)슬래시나 드라이브 문자, 콜론 및 (역)슬래시를 합친 것으로 시작함을 의미합니다.

  더 보기

  [`abspath()`](#os.path.abspath "os.path.abspath")

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.13에서 변경: 윈도우에서, 주어진 경로가 정확히 하나의 (역)슬래시로 시작하면 `False`를 반환합니다.

**os.path.isfile(*path*)**
  *path*가 [`존재하는`](#os.path.exists "os.path.exists") 일반 파일이면 `True`를 반환합니다. 이것은 심볼릭 링크를 따르므로, 같은 경로에 대해 [`islink()`](#os.path.islink "os.path.islink")와 [`isfile()`](#os.path.isfile "os.path.isfile")이 모두 참일 수 있습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.isdir(*path*, */*)**
  *path*가 [`존재하는`](#os.path.exists "os.path.exists") 디렉터리이면 `True`를 반환합니다. 이것은 심볼릭 링크를 따르므로, 같은 경로에 대해 [`islink()`](#os.path.islink "os.path.islink")와 [`isdir()`](#os.path.isdir "os.path.isdir")이 모두 참일 수 있습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.isjunction(*path*)**
  *path*가 정션(junction)인 [`존재하는`](#os.path.lexists "os.path.lexists") 디렉터리 항목을 가리키면 `True`를 반환합니다. 현재 플랫폼에서 정션을 지원하지 않으면 항상 `False`를 반환합니다.

  버전 3.12에 추가.

**os.path.islink(*path*)**
  *path*가 심볼릭 링크인 [`존재하는`](#os.path.exists "os.path.exists") 디렉터리 항목을 가리키면 `True`를 반환합니다. 파이썬 런타임에서 심볼릭 링크를 지원하지 않으면 항상 `False`입니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.ismount(*path*)**
  경로명 *path*가 *마운트 지점(mount point)*, 즉 다른 파일 시스템이 마운트된 파일 시스템의 지점이면 `True`를 반환합니다. POSIX에서, 이 함수는 *path*의 부모인 `path/..`가 *path*와 다른 장치에 있는지, 또는 `path/..`와 *path*가 같은 장치에서 같은 i-노드를 가리키는지를 확인합니다. 이 방법은 모든 유닉스와 POSIX 변형에서 마운트 지점을 감지해야 합니다. 같은 파일 시스템에서의 바인드 마운트는 신뢰성 있게 감지할 수 없습니다. 리눅스 시스템에서, btrfs 하위 볼륨의 경우 마운트 지점이 아니더라도 항상 `True`를 반환합니다. 윈도우에서, 드라이브 문자 루트와 공유 UNC는 항상 마운트 지점이며, 다른 모든 경로의 경우 `GetVolumePathName`을 호출하여 입력 경로와 다른지 확인합니다.

  버전 3.4에서 변경: 윈도우에서 비 루트 마운트 지점 감지 지원을 추가했습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.isdevdrive(*path*)**
  경로명 *path*가 윈도우 개발 드라이브(Dev Drive)에 있으면 `True`를 반환합니다. 개발 드라이브는 개발자 시나리오에 최적화되어 있으며, 파일 읽기와 쓰기에 더 빠른 성능을 제공합니다. 소스 코드, 임시 빌드 디렉터리, 패키지 캐시, 기타 IO 집약적인 작업에 사용하는 것이 좋습니다.

  인식할 수 있는 드라이브가 없는 경로와 같은 유효하지 않은 경로에 대해서는 에러를 발생시킬 수 있지만, 개발 드라이브를 지원하지 않는 플랫폼에서는 `False`를 반환합니다. 개발 드라이브를 활성화하고 만드는 방법에 대한 정보는 [윈도우 설명서](https://learn.microsoft.com/windows/dev-drive/)를 참조하세요.

  버전 3.12에 추가.

  버전 3.13에서 변경: 이제 이 함수는 모든 플랫폼에서 사용할 수 있으며, 개발 드라이브를 지원하지 않는 플랫폼에서는 항상 `False`를 반환합니다

**os.path.isreserved(*path*)**
  *path*가 현재 시스템에서 예약된 경로명이면 `True`를 반환합니다.

  윈도우에서, 예약된 파일명에는 공백이나 점으로 끝나는 것; 콜론(즉 “name:stream”과 같은 파일 스트림), 와일드카드 문자(즉 `'*?"<>'`), 파이프 또는 ASCII 제어 문자를 포함하는 것; 그리고 “NUL”, “CON”, “CONIN$”, “CONOUT$”, “AUX”, “PRN”, “COM1”, “LPT1”과 같은 DOS 장치 이름이 포함됩니다.

  참고

  이 함수는 대부분의 윈도우 시스템에서 예약된 경로에 대한 규칙을 근사합니다. 이 규칙은 다양한 윈도우 릴리스에 걸쳐 시간이 지남에 따라 변경됩니다. 규칙의 변경 사항이 널리 제공됨에 따라 향후 파이썬 릴리스에서 이 함수가 갱신될 수 있습니다.

  [가용성](intro.md#availability): Windows.

  버전 3.13에 추가.

**os.path.join(*path*, */*, paths*)**
  하나 이상의 경로 세그먼트를 지능적으로 결합합니다. 반환 값은 *path*와 **paths*의 모든 멤버를, 마지막을 제외한 비어 있지 않은 각 부분 다음에 정확히 하나의 디렉터리 구분자가 오도록 이어붙인 것입니다. 즉, 마지막 부분이 비어 있거나 구분자로 끝날 때만 결과가 구분자로 끝납니다.

  세그먼트가 절대 경로이면(윈도우에서는 드라이브와 루트가 모두 필요합니다), 이전의 모든 세그먼트가 무시되고 절대 경로 세그먼트에서부터 결합이 계속됩니다. 예를 들어 리눅스에서는:

  ```python
  >>> os.path.join('/home/foo', 'bar')
  '/home/foo/bar'
  >>> os.path.join('/home/foo', '/home/bar')
  '/home/bar'
  ```

  윈도우에서, 루트가 있는 경로 세그먼트(예를 들어, `r'\foo'`)를 만나도 드라이브는 재설정되지 않습니다. 세그먼트가 다른 드라이브에 있거나 절대 경로이면, 이전의 모든 세그먼트가 무시되고 드라이브가 재설정됩니다. 예를 들면:

  ```python
  >>> os.path.join('c:\\', 'foo')
  'c:\\foo'
  >>> os.path.join('c:\\foo', 'd:\\bar')
  'd:\\bar'
  ```

  각 드라이브에 현재 디렉터리가 있으므로, `os.path.join("c:", "foo")`는 `c:\foo`가 아니라 드라이브 `C:`의 현재 디렉터리에 상대적인 경로(`c:foo`)를 나타낸다는 점에 유의하세요.

  버전 3.6에서 변경: *path*와 *paths*에 대해 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.normcase(*path*, */*)**
  경로명의 대소 문자를 정규화합니다. 윈도우에서는, 경로명의 모든 문자를 소문자로 변환하고, 슬래시도 역 슬래시로 변환합니다. 다른 운영 체제에서는, 경로를 변경하지 않고 반환합니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.normpath(*path*)**
  중복된 구분자와 상위 수준 참조를 접어 경로명을 정규화합니다. 그래서 `A//B`, `A/B/`, `A/./B` 및 `A/foo/../B`가 모두 `A/B`가 됩니다. 이 문자열 조작은 심볼릭 링크가 포함된 경로의 의미를 변경할 수 있습니다. 윈도우에서는, 슬래시를 역 슬래시로 변환합니다. 대소 문자를 정규화하려면, [`normcase()`](#os.path.normcase "os.path.normcase")를 사용하십시오.

  참고

  POSIX 시스템에서는, [IEEE Std 1003.1 2013 Edition; 4.13 Pathname Resolution](https://pubs.opengroup.org/onlinepubs/9699919799/basedefs/V1_chap04.html#tag_04_13)에 따라, 경로명이 정확히 두 개의 슬래시로 시작하면 선행 문자 다음에 오는 첫 번째 구성 요소는 구현이 정의한 방식으로 해석될 수 있습니다. 다만 세 개 이상의 선행 문자는 단일 문자로 취급해야 합니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.realpath(*path*, */*, *, *strict=False*)**
  (운영 체제에서 지원한다면) 경로에서 만나는 모든 심볼릭 링크를 제거하여 지정된 파일명의 규범적 경로를 반환합니다. 윈도우에서, 이 함수는 `C:\\PROGRA~1`과 같은 MS-DOS(8.3이라고도 합니다) 스타일 이름도 `C:\\Program Files`로 해석합니다. 반환되는 경로는 운영 체제가 보고하는 대소문자를 사용하며, 이는 *path*의 대소문자와 다를 수 있습니다. 특히 드라이브 문자는 대문자가 됩니다.

  기본적으로, 경로는 존재하지 않거나, 심볼릭 링크 루프이거나, 평가할 때 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생하는 첫 번째 구성 요소까지 평가됩니다. 이러한 구성 요소는 모두 변경 없이 경로의 존재하는 부분에 덧붙여집니다.

  이런 방식으로 처리되는 에러에는 “access denied”, “not a directory”, “bad argument to internal function” 등이 있습니다. 따라서, 결과 경로는 없거나 액세스할 수 없을 수 있고, 여전히 링크나 루프를 포함할 수 있으며, 디렉터리가 아닌 것을 거쳐 갈 수 있습니다.

  이 동작은 키워드 인자로 수정할 수 있습니다:

  *strict*가 `True`이면, 경로를 평가할 때 만나는 첫 번째 에러가 다시 발생합니다. 특히, *path*가 존재하지 않으면 [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError")가, 다른 이유로 액세스할 수 없으면 다른 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. *strict*가 [`ALL_BUT_LAST`](#os.path.ALL_BUT_LAST "os.path.ALL_BUT_LAST")이면, 경로의 마지막 구성 요소가 없는 것이 허용되지만, 다른 모든 에러는 발생합니다.

  *strict*가 [`os.path.ALLOW_MISSING`](#os.path.ALLOW_MISSING "os.path.ALLOW_MISSING")이면, (`strict=True`에서처럼) [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError") 이외의 에러가 다시 발생합니다. 따라서, 반환되는 경로에는 심볼릭 링크가 포함되지 않지만, 지정된 파일과 일부 부모 디렉터리가 없을 수 있습니다.

  참고

  이 함수는 경로를 규범적으로 만드는 운영 체제의 절차를 흉내 냅니다. 이 절차는 링크와 후속 경로 구성 요소가 상호 작용하는 방식에 있어서 윈도우와 유닉스 간에 약간 다릅니다.

  운영 체제 API는 필요에 따라 경로를 규범적으로 만들므로, 일반적으로 이 함수를 호출할 필요가 없습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.8에서 변경: 윈도우에서 심볼릭 링크와 정션(junctions)이 이제 해석됩니다.

  버전 3.10에서 변경: *strict* 매개변수가 추가되었습니다.

  버전 3.15에서 변경: *strict* 매개변수에 [`ALL_BUT_LAST`](#os.path.ALL_BUT_LAST "os.path.ALL_BUT_LAST")와 [`ALLOW_MISSING`](#os.path.ALLOW_MISSING "os.path.ALLOW_MISSING") 값이 추가되었습니다.

**os.path.ALL_BUT_LAST**
  [`realpath()`](#os.path.realpath "os.path.realpath")의 *strict* 인자에 사용되는 특수 값.

  버전 3.15에 추가.

**os.path.ALLOW_MISSING**
  [`realpath()`](#os.path.realpath "os.path.realpath")의 *strict* 인자에 사용되는 특수 값.

  버전 3.15에 추가.

**os.path.relpath(*path*, *start=os.curdir*)**
  현재 디렉터리나 선택적 *start* 디렉터리로부터 *path*로의 상대 파일 경로를 반환합니다. 이것은 경로 계산입니다: *path*나 *start*의 존재나 특성을 확인하기 위해 파일 시스템을 액세스하지 않습니다. 윈도우에서, *path*와 *start*가 다른 드라이브에 있을 때 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  *start*의 기본값은 [`os.curdir`](os.md#os.curdir "os.curdir")입니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.samefile(*path1*, *path2*, */*)**
  두 경로명 인자가 같은 파일이나 디렉터리를 가리키면 `True`를 반환합니다. 장치 번호와 i-노드 번호로 결정하며 경로명 중 어느 하나에 대해 [`os.stat()`](os.md#os.stat "os.stat") 호출이 실패하면 예외를 발생시킵니다.

  버전 3.2에서 변경: 윈도우 지원이 추가되었습니다.

  버전 3.4에서 변경: 윈도우는 이제 다른 모든 플랫폼과 같은 구현을 사용합니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.sameopenfile(*fp1*, *fp2*)**
  파일 기술자 *fp1*과 *fp2*가 같은 파일을 가리키면 `True`를 반환합니다.

  버전 3.2에서 변경: 윈도우 지원이 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.samestat(*stat1*, *stat2*, */*)**
  stat 튜플 *stat1*과 *stat2*가 같은 파일을 가리키면 `True`를 반환합니다. 이러한 구조는 [`os.fstat()`](os.md#os.fstat "os.fstat"), [`os.lstat()`](os.md#os.lstat "os.lstat") 또는 [`os.stat()`](os.md#os.stat "os.stat")에 의해 반환되었을 수 있습니다. 이 함수는 [`samefile()`](#os.path.samefile "os.path.samefile")과 [`sameopenfile()`](#os.path.sameopenfile "os.path.sameopenfile")에서 사용하는 하부 비교를 구현합니다.

  버전 3.4에서 변경: 윈도우 지원이 추가되었습니다.

**os.path.split(*path*, */*)**
  경로명 *path*를 `(head, tail)` 쌍으로 분할합니다. 여기서 *tail*은 마지막 경로명 구성 요소이고 *head*는 그 앞에 오는 모든 것입니다. *tail* 부분에는 절대로 슬래시가 포함되지 않습니다. *path*가 슬래시로 끝나면, *tail*은 비어 있습니다. *path*에 슬래시가 없으면, *head*는 비어 있습니다. *path*가 비어 있으면, *head*와 *tail*이 모두 비어 있습니다. 후행 슬래시는 루트(하나 이상의 슬래시로만 구성됩니다)가 아닌 한 *head*에서 제거됩니다. 모든 경우에, `join(head, tail)`은 *path*와 같은 위치에 대한 경로를 반환합니다 (하지만 문자열은 다를 수 있습니다). 함수 [`join()`](#os.path.join "os.path.join"), [`dirname()`](#os.path.dirname "os.path.dirname"), [`basename()`](#os.path.basename "os.path.basename")도 참조하세요.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.splitdrive(*path*, */*)**
  경로명 *path*를 쌍 `(drive, tail)`로 분할합니다. 여기서 *drive*는 마운트 지점이나 빈 문자열입니다. 드라이브 지정을 사용하지 않는 시스템에서 *drive*는 항상 빈 문자열입니다. 모든 경우에, `drive + tail`은 *path*와 같습니다.

  윈도우에서는, 경로명을 드라이브/UNC 공유 지점과 상대 경로로 분할합니다.

  경로에 드라이브 문자가 포함되면, drive는 콜론까지의 콜론을 포함하는 모든 것을 포함합니다:

  ```python
  >>> splitdrive("c:/dir")
  ("c:", "/dir")
  ```

  경로에 UNC 경로가 포함되면, drive는 호스트 이름과 공유를 포함합니다:

  ```python
  >>> splitdrive("//host/computer/dir")
  ("//host/computer", "/dir")
  ```

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.splitroot(*path*, */*)**
  경로명 *path*를 3항 튜플 `(drive, root, tail)`로 분할합니다. 여기서 *drive*는 장치 이름이나 마운트 지점, *root*는 드라이브 뒤에 오는 구분자 문자열, *tail*은 루트 뒤의 모든 것입니다. 이 항목들 모두 빈 문자열일 수 있습니다. 모든 경우에, `drive + root + tail`은 *path*와 같습니다.

  POSIX 시스템에서, *drive*는 항상 비어 있습니다. *root*는 비어 있거나(*path*가 상대적이면), 하나의 슬래시이거나(*path*가 절대적이면), 두 개의 슬래시([IEEE Std 1003.1-2017; 4.13 Pathname Resolution](https://pubs.opengroup.org/onlinepubs/9699919799/basedefs/V1_chap04.html#tag_04_13)에 따라 구현이 정의합니다)일 수 있습니다. 예를 들면:

  ```python
  >>> splitroot('/home/sam')
  ('', '/', 'home/sam')
  >>> splitroot('//home/sam')
  ('', '//', 'home/sam')
  >>> splitroot('///home/sam')
  ('', '/', '//home/sam')
  ```

  윈도우에서, *drive*는 비어 있거나, 드라이브 문자 이름, UNC 공유 또는 장치 이름일 수 있습니다. *root*는 비어 있거나, 슬래시 또는 역슬래시일 수 있습니다. 예를 들면:

  ```python
  >>> splitroot('C:/Users/Sam')
  ('C:', '/', 'Users/Sam')
  >>> splitroot('//Server/Share/Users/Sam')
  ('//Server/Share', '/', 'Users/Sam')
  ```

  버전 3.12에 추가.

**os.path.splitext(*path*, */*)**
  경로명 *path*를 `root + ext == path`가 되도록 쌍 `\ (root, ext)`로 분할하는데, 확장자 *ext*는 비어 있거나 마침표로 시작하고 최대 하나의 마침표를 포함합니다.

  경로에 확장자가 없으면, *ext*는 `''`이 됩니다:

  ```python
  >>> splitext('bar')
  ('bar', '')
  ```

  경로에 확장자가 있으면, *ext*는 선행 마침표를 포함하여 이 확장자로 설정됩니다. 그 앞에 있는 마침표는 무시된다는 점에 유의하세요:

  ```python
  >>> splitext('foo.bar.exe')
  ('foo.bar', '.exe')
  >>> splitext('/foo/bar.exe')
  ('/foo/bar', '.exe')
  ```

  경로의 마지막 구성 요소의 선행 마침표는 root의 일부로 간주합니다:

  ```python
  >>> splitext('.cshrc')
  ('.cshrc', '')
  >>> splitext('/foo/....jpg')
  ('/foo/....jpg', '')
  ```

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.path.supports_unicode_filenames**
  (파일 시스템에 의해 부과된 제한 내에서) 임의의 유니코드 문자열을 파일 이름으로 사용할 수 있으면 `True`.
