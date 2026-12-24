<!-- 원문: https://man7.org/linux/man-pages/man7/path_resolution.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# path_resolution(7)

## 이름

path_resolution - 경로 이름이 파일로 해석되는 방식

## 설명

일부 UNIX/Linux 시스템 콜은 하나 이상의 파일 이름을 매개변수로 받습니다. 파일 이름(또는 경로 이름)은 다음과 같이 해석됩니다.

### 1단계: 해석 과정의 시작

경로 이름이 '/' 문자로 시작하면 시작 조회 디렉터리는 호출한 프로세스의 루트 디렉터리입니다. 프로세스는 부모로부터 루트 디렉터리를 상속합니다. 보통 이는 파일 계층 구조의 루트 디렉터리입니다. 프로세스는 [chroot(2)](https://man7.org/linux/man-pages/man2/chroot.2.html) 시스템 콜을 사용해 다른 루트 디렉터리를 얻거나, `RESOLVE_IN_ROOT` 플래그를 설정한 [openat2(2)](https://man7.org/linux/man-pages/man2/openat2.2.html)를 사용해 일시적으로 다른 루트 디렉터리를 사용할 수 있습니다.

프로세스 자신이나 그 조상 중 하나가 `CLONE_NEWNS` 플래그를 설정한 [clone(2)](clone.2.md) 시스템 콜 호출로 시작되었다면, 프로세스는 완전히 비공개인 마운트 네임스페이스를 가질 수 있습니다. 여기까지가 경로 이름의 '/' 부분을 처리하는 방식입니다.

경로 이름이 '/' 문자로 시작하지 않으면 해석 과정의 시작 조회 디렉터리는 프로세스의 현재 작업 디렉터리입니다. [openat(2)](open.2.md) 스타일의 시스템 콜에서는 *dfd* 인수(또는 *dfd* 인수로 `AT_FDCWD`를 전달하면 현재 작업 디렉터리)입니다. 현재 작업 디렉터리는 부모로부터 상속되며, [chdir(2)](https://man7.org/linux/man-pages/man2/chdir.2.html) 시스템 콜을 사용해 변경할 수 있습니다.

'/' 문자로 시작하는 경로 이름을 절대 경로 이름이라고 합니다. '/'로 시작하지 않는 경로 이름을 상대 경로 이름이라고 합니다.

### 2단계: 경로를 따라가기

현재 조회 디렉터리를 시작 조회 디렉터리로 설정합니다. 이제 경로 이름의 마지막이 아닌 각 구성 요소에 대해, 현재 조회 디렉터리에서 그 구성 요소를 조회합니다. 여기서 구성 요소는 '/' 문자로 구분된 부분 문자열입니다.

프로세스에 현재 조회 디렉터리에 대한 검색 권한이 없으면 `EACCES` 오류가 반환됩니다("Permission denied").

구성 요소를 찾을 수 없으면 `ENOENT` 오류가 반환됩니다("No such file or directory").

구성 요소를 찾았지만 디렉터리도 심볼릭 링크도 아니면 `ENOTDIR` 오류가 반환됩니다("Not a directory").

구성 요소를 찾았고 디렉터리이면, 현재 조회 디렉터리를 그 디렉터리로 설정하고 다음 구성 요소로 넘어갑니다.

구성 요소를 찾았고 심볼릭 링크(symlink)이면, 먼저 (현재 조회 디렉터리를 시작 조회 디렉터리로 하여) 이 심볼릭 링크를 해석합니다. 오류가 발생하면 그 오류가 반환됩니다. 결과가 디렉터리가 아니면 `ENOTDIR` 오류가 반환됩니다. 심볼릭 링크의 해석이 성공해 디렉터리를 반환하면, 현재 조회 디렉터리를 그 디렉터리로 설정하고 다음 구성 요소로 넘어갑니다. 경로 이름의 접두사('dirname') 구성 요소에 디렉터리로 해석되는 심볼릭 링크인 파일 이름이 들어 있으면(그 디렉터리의 접두사 구성 요소에 또 심볼릭 링크가 들어 있을 수 있는 식으로), 여기서 해석 과정에 재귀가 포함될 수 있다는 점에 유의하세요. 커널을 스택 오버플로로부터 보호하고 서비스 거부로부터도 보호하기 위해, 최대 재귀 깊이와 따라가는 심볼릭 링크의 최대 수에 제한이 있습니다. 최댓값을 초과하면 `ELOOP` 오류가 반환됩니다("Too many levels of symbolic links").

현재 Linux의 구현에서 경로 이름을 해석하는 동안 따라가는 심볼릭 링크의 최대 수는 40입니다. 2.6.18 이전 커널에서는 재귀 깊이의 제한이 5였습니다. Linux 2.6.18부터 이 제한이 8로 높아졌습니다. Linux 4.2에서 커널의 경로 이름 해석 코드가 재귀를 사용하지 않도록 재작업되었으므로, 남아 있는 유일한 제한은 전체 경로 이름에 대한 최대 40번의 해석입니다.

`RESOLVE_NO_SYMLINKS` 플래그를 설정한 [openat2(2)](https://man7.org/linux/man-pages/man2/openat2.2.html)를 사용하면 이 단계에서 심볼릭 링크의 해석을 막을 수 있습니다.

### 3단계: 마지막 항목 찾기

경로 이름의 마지막 구성 요소에 대한 조회는 앞 단계에서 설명한 다른 모든 구성 요소의 조회와 똑같이 진행되지만, 두 가지 차이가 있습니다. (i) 마지막 구성 요소는 디렉터리일 필요가 없습니다(적어도 경로 해석 과정에 관한 한 그렇습니다. 특정 시스템 콜의 요구 사항 때문에 디렉터리여야 하거나 디렉터리가 아니어야 할 수는 있습니다). (ii) 구성 요소를 찾지 못해도 반드시 오류인 것은 아닙니다. 지금 막 만들고 있는 것일 수도 있습니다. 마지막 항목의 처리에 대한 세부 사항은 특정 시스템 콜의 매뉴얼 페이지에 설명되어 있습니다.

### . 과 ..

관례상 모든 디렉터리에는 "."과 ".." 항목이 있으며, 각각 디렉터리 자신과 부모 디렉터리를 가리킵니다.

경로 해석 과정은 이 항목들이 물리적 파일 시스템에 실제로 있는지와 관계없이 관례적인 의미를 가진다고 가정합니다.

루트보다 위로 올라갈 수는 없습니다. "/.."은 "/"와 같습니다.

### 마운트 지점

"mount dev path" 명령을 실행한 뒤에는 경로 이름 "path"가 장치 "dev"에 있는 파일 시스템 계층 구조의 루트를 가리키며, 더 이상 이전에 가리키던 것을 가리키지 않습니다.

마운트된 파일 시스템 밖으로 나갈 수 있습니다. "path/.."은 "dev"에 있는 파일 시스템 계층 구조 밖의, "path"의 부모 디렉터리를 가리킵니다.

`RESOLVE_NO_XDEV` 플래그를 설정한 [openat2(2)](https://man7.org/linux/man-pages/man2/openat2.2.html)를 사용하면 마운트 지점의 통과를 막을 수 있습니다(단, 이는 바인드 마운트의 통과도 제한한다는 점에 유의하세요).

### 뒤에 붙는 슬래시

경로 이름이 '/'로 끝나면 앞 구성 요소가 2단계처럼 강제로 해석됩니다. 슬래시 앞의 구성 요소는 존재하고 디렉터리로 해석되거나, 경로 이름이 해석된 직후에 만들 디렉터리의 이름이어야 합니다. 그렇지 않으면 뒤에 붙는 '/'는 무시됩니다.

### 마지막 심볼릭 링크

경로 이름의 마지막 구성 요소가 심볼릭 링크이면, 참조되는 파일이 심볼릭 링크인지 아니면 심볼릭 링크의 내용에 대한 경로 해석 결과인지는 시스템 콜에 따라 달라집니다. 예를 들어 시스템 콜 [lstat(2)](https://man7.org/linux/man-pages/man2/lstat.2.html)은 심볼릭 링크에 대해 동작하는 반면, [stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html)은 심볼릭 링크가 가리키는 파일에 대해 동작합니다.

### 길이 제한

경로 이름에는 최대 길이가 있습니다. 경로 이름(또는 심볼릭 링크를 해석하는 동안 얻은 중간 경로 이름)이 너무 길면 `ENAMETOOLONG` 오류가 반환됩니다("Filename too long").

### 빈 경로 이름

원래의 UNIX에서 빈 경로 이름은 현재 디렉터리를 가리켰습니다. 오늘날 POSIX는 빈 경로 이름이 성공적으로 해석되어서는 안 된다고 규정합니다. Linux는 이 경우 `ENOENT`를 반환합니다.

### 권한

파일의 권한 비트는 세 비트씩 세 그룹으로 이루어집니다. [chmod(1)](https://man7.org/linux/man-pages/man1/chmod.1.html)와 [stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html)을 참고하세요. 첫 번째 그룹은 호출한 프로세스의 유효 사용자 ID가 파일의 소유자 ID와 같을 때 사용됩니다. 두 번째 그룹은 파일의 그룹 ID가 호출한 프로세스의 유효 그룹 ID와 같거나 ([setgroups(2)](https://man7.org/linux/man-pages/man2/setgroups.2.html)로 설정된) 호출한 프로세스의 보조 그룹 ID 중 하나일 때 사용됩니다. 둘 다 해당하지 않으면 세 번째 그룹이 사용됩니다.

사용되는 세 비트 중 첫 번째 비트는 읽기 권한을, 두 번째 비트는 쓰기 권한을, 마지막 비트는 일반 파일의 경우 실행 권한을, 디렉터리의 경우 검색 권한을 결정합니다.

Linux는 권한 검사에서 유효 사용자 ID 대신 fsuid를 사용합니다. 보통 fsuid는 유효 사용자 ID와 같지만, 시스템 콜 [setfsuid(2)](https://man7.org/linux/man-pages/man2/setfsuid.2.html)로 fsuid를 변경할 수 있습니다.

(여기서 "fsuid"는 "파일 시스템 사용자 ID" 같은 것을 의미합니다. 이 개념은 프로세스가 같은 유효 사용자 ID를 가진 프로세스에 시그널을 보낼 수 있던 시절에 사용자 공간 NFS 서버를 구현하는 데 필요했습니다. 지금은 쓸모가 없습니다. 아무도 [setfsuid(2)](https://man7.org/linux/man-pages/man2/setfsuid.2.html)를 사용하지 않아야 합니다.)

마찬가지로 Linux는 유효 그룹 ID 대신 fsgid("파일 시스템 그룹 ID")를 사용합니다. [setfsgid(2)](https://man7.org/linux/man-pages/man2/setfsgid.2.html)를 참고하세요.

### 권한 검사 우회: 슈퍼유저와 기능 권한

전통적인 UNIX 시스템에서 슈퍼유저(`root`, 사용자 ID 0)는 전능하며, 파일에 접근할 때 모든 권한 제한을 우회합니다.

Linux에서 슈퍼유저 특권은 기능 권한으로 나뉘어 있습니다([capabilities(7)](capabilities.7.md) 참고). 파일 권한 검사와 관련된 기능 권한은 `CAP_DAC_OVERRIDE`와 `CAP_DAC_READ_SEARCH` 두 가지입니다. (프로세스의 fsuid가 0이면 이 기능 권한들을 가집니다.)

`CAP_DAC_OVERRIDE` 기능 권한은 모든 권한 검사를 무시하지만, 실행 권한은 파일의 세 실행 권한 비트 중 하나 이상이 설정되어 있을 때만 부여합니다.

`CAP_DAC_READ_SEARCH` 기능 권한은 디렉터리에 대한 읽기 및 검색 권한과 일반 파일에 대한 읽기 권한을 부여합니다.

## 함께 보기

[readlink(2)](https://man7.org/linux/man-pages/man2/readlink.2.html), [capabilities(7)](capabilities.7.md), [credentials(7)](credentials.7.md), [symlink(7)](https://man7.org/linux/man-pages/man7/symlink.7.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
path_resolution(7) 2021-08-27
https://man7.org/linux/man-pages/man7/path_resolution.7.html

Copyright (C) 2003 Andries Brouwer (aeb@cwi.nl)

%%%LICENSE_START(VERBATIM)
Permission is granted to make and distribute verbatim copies of this
manual provided the copyright notice and this permission notice are
preserved on all copies.

Permission is granted to copy and distribute modified versions of this
manual under the conditions for verbatim copying, provided that the
entire resulting derived work is distributed under the terms of a
permission notice identical to this one.

Since the Linux kernel and libraries are constantly changing, this
manual page may be incorrect or out-of-date.  The author(s) assume no
responsibility for errors or omissions, or for damages resulting from
the use of the information contained herein.  The author(s) may not
have taken the same level of care in the production of this manual,
which is licensed free of charge, as they might when working
professionally.

Formatted or processed versions of this manual, if unaccompanied by
the source, must acknowledge the copyright and authors of this work.
%%%LICENSE_END
```
