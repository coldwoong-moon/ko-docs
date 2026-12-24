<!-- 원문: https://docs.python.org/3.15/library/netrc.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `netrc` — netrc 파일 처리

**소스 코드:** [Lib/netrc.py](https://github.com/python/cpython/tree/3.15/Lib/netrc.py)

---

[`netrc`](#netrc.netrc "netrc.netrc") 클래스는 유닉스 **ftp** 프로그램과 다른 FTP 클라이언트가 사용하는 netrc 파일 형식을 구문 분석하고 캡슐화합니다.

**class netrc.netrc([*file*])**
  [`netrc`](#netrc.netrc "netrc.netrc") 인스턴스나 서브 클래스 인스턴스는 netrc 파일의 데이터를 캡슐화합니다. 초기화 인자가 있으면, 구문 분석할 파일을 지정합니다. 인자가 제공되지 않으면, ([`os.path.expanduser()`](os.path.md#os.path.expanduser "os.path.expanduser")에 의해 결정되는) 사용자의 홈 디렉터리에 있는 `.netrc` 파일을 읽습니다. 그렇지 않으면, [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError") 예외가 발생합니다. 구문 분석 에러는 파일명, 줄 번호, 종료 토큰을 포함한 진단 정보와 함께 [`NetrcParseError`](#netrc.NetrcParseError "netrc.NetrcParseError")를 발생시킵니다.

  POSIX 시스템에서 인자가 지정되지 않으면, `.netrc` 파일에 비밀번호가 있을 때 파일 소유권이나 권한이 안전하지 않으면(프로세스를 실행하는 사용자가 아닌 사용자가 소유하거나, 다른 사용자가 읽거나 쓰기 위해 액세스할 수 있으면) [`NetrcParseError`](#netrc.NetrcParseError "netrc.NetrcParseError")를 발생시킵니다. 이는 ftp와 `.netrc`를 사용하는 다른 프로그램과 동등한 보안 동작을 구현합니다. 이러한 보안 검사는 [`os.getuid()`](os.md#os.getuid "os.getuid")를 지원하지 않는 플랫폼에서는 사용할 수 없습니다.

  버전 3.4에서 변경: POSIX 권한 검사를 추가했습니다.

  버전 3.7에서 변경: *file*이 인자로 전달되지 않으면 [`os.path.expanduser()`](os.path.md#os.path.expanduser "os.path.expanduser")가 `.netrc` 파일의 위치를 찾는 데 사용됩니다.

  버전 3.10에서 변경: [`netrc`](#netrc.netrc "netrc.netrc")는 로케일 특정 인코딩을 사용하기 전에 UTF-8 인코딩을 시도합니다. netrc 파일의 항목이 더는 모든 토큰을 포함할 필요가 없습니다. 누락된 토큰의 값은 기본적으로 빈 문자열입니다. 이제 모든 토큰과 그 값에 공백과 비 ASCII 문자 같은 임의의 문자가 포함될 수 있습니다. 로그인 이름이 anonymous이면, 보안 검사를 유발하지 않습니다.

**exception netrc.NetrcParseError**
  소스 텍스트에 문법적인 에러가 있을 때 [`netrc`](#netrc.netrc "netrc.netrc") 클래스에서 발생하는 예외. 이 예외 인스턴스는 세 가지 흥미로운 어트리뷰트를 제공합니다.

  **msg**
    에러의 텍스트 설명.

  **filename**
    소스 파일의 이름.

  **lineno**
    에러가 발견된 줄 번호.

## netrc 객체

[`netrc`](#netrc.netrc "netrc.netrc") 인스턴스에는 다음과 같은 메서드가 있습니다:

**netrc.authenticators(*host*)**
  *host*에 대한 인증 자의 3-tuple `(login, account, password)`를 반환합니다. netrc 파일에 주어진 호스트에 대한 항목이 없으면 ‘default’ 항목과 연관된 튜플을 반환합니다. 일치하는 호스트도 기본 항목도 사용할 수 없으면 `None`을 반환합니다.

**netrc.__repr__()**
  클래스 데이터를 netrc 파일의 형식의 문자열로 덤프합니다. (이것은 주석을 버리고 엔트리를 재정렬할 수 있습니다.)

[`netrc`](#netrc.netrc "netrc.netrc")의 인스턴스에는 공개 인스턴스 변수가 있습니다:

**netrc.hosts**
  호스트 이름을 `(login, account, password)` 튜플에 매핑하는 딕셔너리. ‘default’ 항목이 있으면 그 이름의 의사 호스트로 표시됩니다.

**netrc.macros**
  매크로 이름을 문자열 리스트에 매핑하는 딕셔너리.
