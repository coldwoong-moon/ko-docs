<!-- 원문: https://man7.org/linux/man-pages/man7/hier.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# hier(7)

## 이름

hier - 파일 시스템 계층 구조에 대한 설명

## 설명

일반적인 Linux 시스템에는 다음과 같은 디렉터리들이 있습니다.

-   `/`

    루트 디렉터리입니다. 전체 트리가 시작되는 곳입니다.

-   `/bin`

    이 디렉터리에는 단일 사용자 모드에서 필요하고 시스템을 가동하거나 복구하는 데 필요한 실행 프로그램이 들어 있습니다.

-   `/boot`

    부트 로더의 정적 파일이 들어 있습니다. 이 디렉터리에는 부팅 과정에 필요한 파일만 있습니다. 맵 설치 프로그램과 구성 파일은 `/sbin`과 `/etc`에 두어야 합니다. 운영 체제 커널(예: initrd)은 `/`나 `/boot`에 있어야 합니다.

-   `/dev`

    물리적 장치를 가리키는 특수 파일 또는 장치 파일입니다. [mknod(1)](https://man7.org/linux/man-pages/man1/mknod.1.html)를 참고하세요.

-   `/etc`

    해당 머신에 국한된 구성 파일이 들어 있습니다. X11 같은 일부 큰 소프트웨어 패키지는 `/etc` 아래에 자체 하위 디렉터리를 둘 수 있습니다. 사이트 전체의 구성 파일은 여기나 `/usr/etc`에 둘 수 있습니다. 그렇더라도 프로그램은 항상 `/etc`에서 이 파일들을 찾아야 하며, 이 파일들에 대한 `/usr/etc`로의 링크를 둘 수 있습니다.

-   `/etc/opt`

    `/opt`에 설치된 추가 애플리케이션의 호스트별 구성 파일입니다.

-   `/etc/sgml`

    이 디렉터리에는 SGML의 구성 파일이 들어 있습니다(선택 사항).

-   `/etc/skel`

    새 사용자 계정이 만들어지면 보통 이 디렉터리의 파일이 사용자의 홈 디렉터리로 복사됩니다.

-   `/etc/X11`

    X11 윈도 시스템의 구성 파일입니다(선택 사항).

-   `/etc/xml`

    이 디렉터리에는 XML의 구성 파일이 들어 있습니다(선택 사항).

-   `/home`

    사용자의 홈 디렉터리가 있는 머신에서 홈 디렉터리는 보통 직접적으로든 아니든 이 디렉터리 아래에 있습니다. 이 디렉터리의 구조는 해당 시스템의 관리 방침에 따라 달라집니다(선택 사항).

-   `/lib`

    이 디렉터리에는 시스템을 부팅하고 루트 파일 시스템의 명령을 실행하는 데 필요한 공유 라이브러리가 있어야 합니다.

-   `/lib<qual>`

    이 디렉터리들은 별도의 라이브러리가 필요한 둘 이상의 바이너리 형식을 지원하는 시스템에 있는 `/lib`의 변형입니다(선택 사항).

-   `/lib/modules`

    적재 가능한 커널 모듈입니다(선택 사항).

-   `/lost+found`

    이 디렉터리에는 파일 시스템에서 잃어버린 항목이 들어 있습니다. 이 항목은 보통 디스크 결함이나 시스템 충돌의 결과로 훼손된 파일 조각입니다.

-   `/media`

    이 디렉터리에는 CD나 DVD 디스크, USB 스틱 같은 이동식 미디어의 마운트 지점이 들어 있습니다. 특정 유형의 미디어를 마운트할 장치가 둘 이상 있는 시스템에서는 위에서 사용할 수 있는 이름에 '0'부터 시작하는 숫자를 덧붙여 마운트 디렉터리를 만들 수 있지만, 숫자가 붙지 않은 이름도 있어야 합니다.

-   `/media/floppy[1-9]`

    플로피 드라이브입니다(선택 사항).

-   `/media/cdrom[1-9]`

    CD-ROM 드라이브입니다(선택 사항).

-   `/media/cdrecorder[1-9]`

    CD 기록 장치입니다(선택 사항).

-   `/media/zip[1-9]`

    Zip 드라이브입니다(선택 사항).

-   `/media/usb[1-9]`

    USB 드라이브입니다(선택 사항).

-   `/mnt`

    이 디렉터리는 임시로 마운트하는 파일 시스템의 마운트 지점입니다. 일부 배포판에서 `/mnt`에는 여러 임시 파일 시스템의 마운트 지점으로 사용하기 위한 하위 디렉터리가 들어 있습니다.

-   `/opt`

    이 디렉터리에는 정적 파일이 들어 있는 추가 패키지가 있어야 합니다.

-   `/proc`

    실행 중인 프로세스와 커널에 대한 정보를 제공하는 *proc* 파일 시스템의 마운트 지점입니다. 이 의사 파일 시스템은 [proc(5)](proc.5.md)에 더 자세히 설명되어 있습니다.

-   `/root`

    이 디렉터리는 보통 root 사용자의 홈 디렉터리입니다(선택 사항).

-   `/run`

    이 디렉터리에는 부팅된 이후의 시스템을 설명하는 정보가 들어 있습니다. 한때 `/var/run`이 이 목적으로 사용되었으며, 프로그램은 그것을 계속 사용할 수 있습니다.

-   `/sbin`

    `/bin`과 마찬가지로 이 디렉터리에는 시스템을 부팅하는 데 필요하지만 보통 일반 사용자가 실행하지 않는 명령이 있습니다.

-   `/srv`

    이 디렉터리에는 이 시스템이 제공하는 사이트별 데이터가 들어 있습니다.

-   `/sys`

    sysfs 파일 시스템의 마운트 지점입니다. sysfs는 `/proc`처럼 커널에 대한 정보를 제공하지만, kobject 인프라의 형식을 따라 더 잘 구조화되어 있습니다.

-   `/tmp`

    이 디렉터리에는 정기 작업이나 시스템 부팅 등에 의해 예고 없이 삭제될 수 있는 임시 파일이 들어 있습니다.

-   `/usr`

    이 디렉터리는 보통 별도의 파티션에서 마운트됩니다. Linux를 실행하는 여러 머신에서 마운트할 수 있도록 공유 가능한 읽기 전용 데이터만 있어야 합니다.

-   `/usr/X11R6`

    X-Window 시스템, 버전 11 릴리스 6입니다(FHS 2.3에 있고 FHS 3.0에서 제거됨).

-   `/usr/X11R6/bin`

    X-Window 시스템에 속하는 바이너리입니다. 더 전통적인 `/usr/bin/X11`에서 여기로 연결되는 심볼릭 링크가 있는 경우가 많습니다.

-   `/usr/X11R6/lib`

    X-Window 시스템과 연관된 데이터 파일입니다.

-   `/usr/X11R6/lib/X11`

    X를 실행하는 데 필요한 여러 파일이 들어 있습니다. `/usr/lib/X11`에서 이 디렉터리로 연결되는 심볼릭 링크가 있는 경우가 많습니다.

-   `/usr/X11R6/include/X11`

    X11 윈도 시스템을 사용하는 프로그램을 컴파일하는 데 필요한 헤더 파일이 들어 있습니다. `/usr/include/X11`에서 이 디렉터리로 연결되는 심볼릭 링크가 있는 경우가 많습니다.

-   `/usr/bin`

    실행 프로그램의 기본 디렉터리입니다. 일반 사용자가 실행하는 프로그램 중 부팅이나 시스템 복구에 필요하지 않고 로컬로 설치되지 않은 대부분의 프로그램은 이 디렉터리에 두어야 합니다.

-   `/usr/bin/mh`

    MH 메일 처리 시스템의 명령입니다(선택 사항).

-   `/usr/bin/X11`

    X11 실행 파일을 찾는 전통적인 위치입니다. Linux에서는 보통 `/usr/X11R6/bin`에 대한 심볼릭 링크입니다.

-   `/usr/dict`

    `/usr/share/dict`로 대체되었습니다.

-   `/usr/doc`

    `/usr/share/doc`로 대체되었습니다.

-   `/usr/etc`

    여러 머신에서 공유할 사이트 전체의 구성 파일을 이 디렉터리에 저장할 수 있습니다. 하지만 명령은 항상 `/etc` 디렉터리를 사용해 그 파일들을 참조해야 합니다. `/etc`에 있는 파일의 링크는 `/usr/etc`의 해당 파일을 가리켜야 합니다.

-   `/usr/games`

    게임과 교육용 프로그램의 바이너리입니다(선택 사항).

-   `/usr/include`

    C 컴파일러의 헤더 파일입니다.

-   `/usr/include/bsd`

    BSD 호환 헤더 파일입니다(선택 사항).

-   `/usr/include/X11`

    C 컴파일러와 X-Window 시스템의 헤더 파일입니다. 보통 `/usr/X11R6/include/X11`에 대한 심볼릭 링크입니다.

-   `/usr/include/asm`

    일부 어셈블러 함수를 선언하는 헤더 파일입니다. 예전에는 `/usr/src/linux/include/asm`에 대한 심볼릭 링크였습니다.

-   `/usr/include/linux`

    시스템 릴리스마다 바뀔 수 있는 정보가 들어 있으며, 예전에는 운영 체제별 정보를 얻기 위한 `/usr/src/linux/include/linux`에 대한 심볼릭 링크였습니다.

    (이곳에는 현재 libc와 함께, 그리고 사용자 공간에서 올바르게 작동하는 헤더 파일을 두어야 한다는 점에 유의하세요. 하지만 Linux 커널 소스는 사용자 프로그램과 함께 사용하도록 설계되지 않았으며, 사용 중인 libc에 대해 아무것도 알지 못합니다. `/usr/include/asm`과 `/usr/include/linux`가 임의의 커널 트리를 가리키게 하면 문제가 생길 가능성이 매우 큽니다. Debian 시스템은 이렇게 하지 않으며, libc\*-dev 패키지에서 제공하는, 문제없는 것으로 알려진 커널 버전의 헤더를 사용합니다.)

-   `/usr/include/g++`

    GNU C++ 컴파일러에서 사용할 헤더 파일입니다.

-   `/usr/lib`

    동적 라이브러리를 포함한 오브젝트 라이브러리와, 보통 직접 호출하지 않는 일부 실행 파일입니다. 더 복잡한 프로그램은 이곳에 하위 디렉터리 전체를 둘 수 있습니다.

-   `/usr/libexec`

    이 디렉터리에는 내부용 바이너리만 들어 있으며, 이 바이너리는 사용자의 셸이나 스크립트에서 직접 실행하기 위한 것이 아닙니다.

-   `/usr/lib<qual>`

    이 디렉터리들은 별도의 라이브러리가 필요한 둘 이상의 바이너리 형식을 지원하는 시스템에 있는 `/usr/lib`의 변형입니다. 단, 심볼릭 링크 `/usr/lib<qual>/X11`은 필요하지 않습니다(선택 사항).

-   `/usr/lib/X11`

    X 프로그램과 연관된 데이터 파일과 X 시스템 자체의 구성 파일을 두는 일반적인 위치입니다. Linux에서는 보통 `/usr/X11R6/lib/X11`에 대한 심볼릭 링크입니다.

-   `/usr/lib/gcc-lib`

    GNU C 컴파일러 [gcc(1)](https://man7.org/linux/man-pages/man1/gcc.1.html)의 실행 파일과 헤더 파일이 들어 있습니다.

-   `/usr/lib/groff`

    GNU groff 문서 서식 시스템의 파일입니다.

-   `/usr/lib/uucp`

    [uucp(1)](https://man7.org/linux/man-pages/man1/uucp.1.html)의 파일입니다.

-   `/usr/local`

    일반적으로 해당 사이트에 국한된 프로그램을 두는 곳입니다.

-   `/usr/local/bin`

    해당 사이트에 국한된 프로그램의 바이너리입니다.

-   `/usr/local/doc`

    로컬 문서입니다.

-   `/usr/local/etc`

    로컬로 설치된 프로그램과 연관된 구성 파일입니다.

-   `/usr/local/games`

    로컬로 설치된 게임의 바이너리입니다.

-   `/usr/local/lib`

    로컬로 설치된 프로그램과 연관된 파일입니다.

-   `/usr/local/lib<qual>`

    이 디렉터리들은 별도의 라이브러리가 필요한 둘 이상의 바이너리 형식을 지원하는 시스템에 있는 `/usr/local/lib`의 변형입니다(선택 사항).

-   `/usr/local/include`

    로컬 C 컴파일러의 헤더 파일입니다.

-   `/usr/local/info`

    로컬로 설치된 프로그램과 연관된 info 페이지입니다.

-   `/usr/local/man`

    로컬로 설치된 프로그램과 연관된 man 페이지입니다.

-   `/usr/local/sbin`

    로컬로 설치된 시스템 관리용 프로그램입니다.

-   `/usr/local/share`

    같은 OS의 서로 다른 아키텍처 사이에서 공유할 수 있는 로컬 애플리케이션 데이터입니다.

-   `/usr/local/src`

    로컬로 설치된 소프트웨어의 소스 코드입니다.

-   `/usr/man`

    `/usr/share/man`으로 대체되었습니다.

-   `/usr/sbin`

    이 디렉터리에는 부팅 과정, `/usr` 마운트, 시스템 복구에 필수적이지 않은 시스템 관리용 프로그램 바이너리가 들어 있습니다.

-   `/usr/share`

    이 디렉터리에는 같은 OS의 서로 다른 아키텍처 사이에서 공유할 수 있는, 특정 애플리케이션 데이터가 있는 하위 디렉터리가 들어 있습니다. 예전에 `/usr/doc`이나 `/usr/lib`, `/usr/man`에 있던 것들이 여기에 있는 경우가 많습니다.

-   `/usr/share/color`

    국제 색상 컨소시엄(ICC) 색상 프로파일 같은 색상 관리 정보가 들어 있습니다(선택 사항).

-   `/usr/share/dict`

    맞춤법 검사기가 사용하는 단어 목록이 들어 있습니다(선택 사항).

-   `/usr/share/dict/words`

    영어 단어 목록입니다(선택 사항).

-   `/usr/share/doc`

    설치된 프로그램에 대한 문서입니다(선택 사항).

-   `/usr/share/games`

    `/usr/games`에 있는 게임의 정적 데이터 파일입니다(선택 사항).

-   `/usr/share/info`

    info 페이지를 두는 곳입니다(선택 사항).

-   `/usr/share/locale`

    로캘 정보를 두는 곳입니다(선택 사항).

-   `/usr/share/man`

    매뉴얼 페이지를 man 페이지 절에 따라 하위 디렉터리에 두는 곳입니다.

-   `/usr/share/man/<locale>/man[1-9]`

    이 디렉터리들에는 특정 로캘의 매뉴얼 페이지가 소스 코드 형식으로 들어 있습니다. 모든 매뉴얼 페이지에 하나의 언어와 코드 집합을 사용하는 시스템은 &lt;locale\> 부분 문자열을 생략할 수 있습니다.

-   `/usr/share/misc`

    같은 OS의 서로 다른 아키텍처 사이에서 공유할 수 있는 기타 데이터입니다.

-   `/usr/share/nls`

    자국어 지원을 위한 메시지 카탈로그를 두는 곳입니다(선택 사항).

-   `/usr/share/ppd`

    Postscript 프린터 정의(PPD) 파일입니다(선택 사항).

-   `/usr/share/sgml`

    SGML의 파일입니다(선택 사항).

-   `/usr/share/sgml/docbook`

    DocBook DTD입니다(선택 사항).

-   `/usr/share/sgml/tei`

    TEI DTD입니다(선택 사항).

-   `/usr/share/sgml/html`

    HTML DTD입니다(선택 사항).

-   `/usr/share/sgml/mathtml`

    MathML DTD입니다(선택 사항).

-   `/usr/share/terminfo`

    terminfo의 데이터베이스입니다(선택 사항).

-   `/usr/share/tmac`

    groff와 함께 배포되지 않는 troff 매크로입니다(선택 사항).

-   `/usr/share/xml`

    XML의 파일입니다(선택 사항).

-   `/usr/share/xml/docbook`

    DocBook DTD입니다(선택 사항).

-   `/usr/share/xml/xhtml`

    XHTML DTD입니다(선택 사항).

-   `/usr/share/xml/mathml`

    MathML DTD입니다(선택 사항).

-   `/usr/share/zoneinfo`

    시간대 정보 파일입니다(선택 사항).

-   `/usr/src`

    시스템의 여러 부분에 대한 소스 파일로, 일부 패키지에 참고용으로 포함되어 있습니다. /usr 아래의 파일은 소프트웨어를 설치할 때를 제외하고 읽기 전용이어야 하므로, 여기에서 자신의 프로젝트를 작업하지 마세요(선택 사항).

-   `/usr/src/linux`

    커널 소스의 전통적인 위치였습니다. 일부 배포판은 제공하는 기본 커널의 소스를 여기에 둡니다. 자신의 커널을 빌드할 때는 다른 디렉터리를 사용하는 것이 좋습니다.

-   `/usr/tmp`

    더 이상 사용되지 않습니다. `/var/tmp`에 대한 링크여야 합니다. 이 링크는 호환성을 위해서만 있으며 사용하지 않아야 합니다.

-   `/var`

    이 디렉터리에는 스풀 파일이나 로그 파일처럼 크기가 바뀔 수 있는 파일이 들어 있습니다.

-   `/var/account`

    프로세스 어카운팅 로그입니다(선택 사항).

-   `/var/adm`

    이 디렉터리는 `/var/log`로 대체되었으며 `/var/log`에 대한 심볼릭 링크여야 합니다.

-   `/var/backups`

    역사적인 이유로 예약되어 있습니다.

-   `/var/cache`

    프로그램을 위해 캐시된 데이터입니다.

-   `/var/cache/fonts`

    로컬에서 생성된 글꼴입니다(선택 사항).

-   `/var/cache/man`

    로컬에서 서식이 적용된 man 페이지입니다(선택 사항).

-   `/var/cache/www`

    WWW 프록시 또는 캐시 데이터입니다(선택 사항).

-   `/var/cache/<package>`

    패키지별 캐시 데이터입니다(선택 사항).

-   `/var/catman/cat[1-9]` 또는 `/var/cache/man/cat[1-9]`

    이 디렉터리들에는 미리 서식이 적용된 매뉴얼 페이지가 man 페이지 절에 따라 들어 있습니다. (미리 서식이 적용된 매뉴얼 페이지의 사용은 권장되지 않습니다.)

-   `/var/crash`

    시스템 충돌 덤프입니다(선택 사항).

-   `/var/cron`

    역사적인 이유로 예약되어 있습니다.

-   `/var/games`

    가변 게임 데이터입니다(선택 사항).

-   `/var/lib`

    프로그램의 가변 상태 정보입니다.

-   `/var/lib/color`

    색상 관리 정보가 들어 있는 가변 파일입니다(선택 사항).

-   `/var/lib/hwclock`

    hwclock의 상태 디렉터리입니다(선택 사항).

-   `/var/lib/misc`

    기타 상태 데이터입니다.

-   `/var/lib/xdm`

    X 디스플레이 매니저의 가변 데이터입니다(선택 사항).

-   `/var/lib/<editor>`

    편집기 백업 파일과 상태입니다(선택 사항).

-   `/var/lib/<name>`

    모든 배포판 패키징 지원에는 이 디렉터리들을 사용해야 합니다.

-   `/var/lib/<package>`

    패키지와 하위 시스템의 상태 데이터입니다(선택 사항).

-   `/var/lib/<pkgtool>`

    패키징 지원 파일입니다(선택 사항).

-   `/var/local`

    `/usr/local`의 가변 데이터입니다.

-   `/var/lock`

    잠금 파일은 이 디렉터리에 둡니다. 장치 잠금 파일의 이름 규칙은 `LCK..<device>`이며, 여기서 `<device>`는 파일 시스템에 있는 장치의 이름입니다. 사용되는 형식은 HDU UUCP 잠금 파일의 형식입니다. 즉, 잠금 파일에는 10바이트 ASCII 십진수로 된 PID와 그 뒤에 줄바꿈 문자가 들어 있습니다.

-   `/var/log`

    기타 로그 파일입니다.

-   `/var/opt`

    `/opt`의 가변 데이터입니다.

-   `/var/mail`

    사용자의 메일함입니다. `/var/spool/mail`을 대체합니다.

-   `/var/msgs`

    역사적인 이유로 예약되어 있습니다.

-   `/var/preserve`

    역사적인 이유로 예약되어 있습니다.

-   `/var/run`

    프로세스 식별자(PID)와 로그인한 사용자 정보 `(utmp)`를 담은 파일 같은 런타임 가변 파일입니다. 이 디렉터리의 파일은 보통 시스템이 부팅될 때 지워집니다.

-   `/var/spool`

    여러 프로그램의 스풀된(또는 대기열에 있는) 파일입니다.

-   `/var/spool/at`

    [at(1)](https://man7.org/linux/man-pages/man1/at.1.html)의 스풀된 작업입니다.

-   `/var/spool/cron`

    [cron(8)](https://man7.org/linux/man-pages/man8/cron.8.html)의 스풀된 작업입니다.

-   `/var/spool/lpd`

    인쇄용으로 스풀된 파일입니다(선택 사항).

-   `/var/spool/lpd/printer`

    특정 프린터의 스풀입니다(선택 사항).

-   `/var/spool/mail`

    `/var/mail`로 대체되었습니다.

-   `/var/spool/mqueue`

    대기열에 있는 발신 메일입니다(선택 사항).

-   `/var/spool/news`

    뉴스의 스풀 디렉터리입니다(선택 사항).

-   `/var/spool/rwho`

    [rwhod(8)](https://man7.org/linux/man-pages/man8/rwhod.8.html)의 스풀된 파일입니다(선택 사항).

-   `/var/spool/smail`

    [smail(1)](https://man7.org/linux/man-pages/man1/smail.1.html) 메일 전달 프로그램의 스풀된 파일입니다.

-   `/var/spool/uucp`

    [uucp(1)](https://man7.org/linux/man-pages/man1/uucp.1.html)의 스풀된 파일입니다(선택 사항).

-   `/var/tmp`

    `/tmp`와 마찬가지로 이 디렉터리에는 정해지지 않은 기간 동안 저장되는 임시 파일이 있습니다.

-   `/var/yp`

    예전에 Sun Yellow Pages(YP)로 알려졌던 NIS의 데이터베이스 파일입니다.

## 표준 준수

파일 시스템 계층 구조 표준(FHS), 버전 3.0, 2015년 3월 19일 발행 <https://refspecs.linuxfoundation.org/fhs.shtml>.

## 버그

이 목록은 완전하지 않으며, 배포판과 시스템에 따라 다르게 구성될 수 있습니다.

## 함께 보기

[find(1)](https://man7.org/linux/man-pages/man1/find.1.html), [ln(1)](https://man7.org/linux/man-pages/man1/ln.1.html), [proc(5)](proc.5.md), [file-hierarchy(7)](https://man7.org/linux/man-pages/man7/file-hierarchy.7.html), [mount(8)](https://man7.org/linux/man-pages/man8/mount.8.html)

파일 시스템 계층 구조 표준(The Filesystem Hierarchy Standard)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
hier(7) 2021-03-22
https://man7.org/linux/man-pages/man7/hier.7.html

Copyright (c) 1993 by Thomas Koenig (ig25@rz.uni-karlsruhe.de)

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

Modified Sun Jul 25 11:05:58 1993 by Rik Faith (faith@cs.unc.edu)
Modified Sat Feb 10 16:18:03 1996 by Urs Thuermann (urs@isnogud.escape.de)
Modified Mon Jun 16 20:02:00 1997 by Nicolás Lichtmaier <nick@debian.org>
Modified Mon Feb  6 16:41:00 1999 by Nicolás Lichtmaier <nick@debian.org>
Modified Tue Feb  8 16:46:45 2000 by Chris Pepper <pepper@tgg.com>
Modified Fri Sep  7 20:32:45 2001 by Tammy Fox <tfox@redhat.com>
```
