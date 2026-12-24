<!-- 원문: https://man7.org/linux/man-pages/man7/time.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# time(7)

## 이름

time - 시간과 타이머의 개요

## 설명

### 실제 시간과 프로세스 시간

*실제 시간*(real time)은 어떤 고정된 시점, 즉 과거의 표준 시점(아래의 Epoch와 달력 시간에 대한 설명 참고)이나 프로세스 수명 중의 어떤 시점(예: 시작)부터 측정한 시간(*경과 시간*)으로 정의됩니다.

*프로세스 시간*(process time)은 프로세스가 사용한 CPU 시간의 양으로 정의됩니다. 이는 *사용자* 부분과 *시스템* 부분으로 나누기도 합니다. 사용자 CPU 시간은 사용자 모드에서 코드를 실행하는 데 쓴 시간입니다. 시스템 CPU 시간은 커널이 프로세스를 대신해 시스템 모드에서 실행하는 데(예: 시스템 콜 실행) 쓴 시간입니다. [time(1)](https://man7.org/linux/man-pages/man1/time.1.html) 명령을 사용하면 프로그램 실행 중에 소비된 CPU 시간의 양을 알 수 있습니다. 프로그램은 [times(2)](https://man7.org/linux/man-pages/man2/times.2.html), [getrusage(2)](https://man7.org/linux/man-pages/man2/getrusage.2.html), [clock(3)](https://man7.org/linux/man-pages/man3/clock.3.html)을 사용해 자신이 소비한 CPU 시간의 양을 알 수 있습니다.

### 하드웨어 시계

대부분의 컴퓨터에는 (배터리로 작동하는) 하드웨어 시계가 있으며, 커널은 부팅할 때 이를 읽어 소프트웨어 시계를 초기화합니다. 자세한 내용은 [rtc(4)](https://man7.org/linux/man-pages/man4/rtc.4.html)와 [hwclock(8)](https://man7.org/linux/man-pages/man8/hwclock.8.html)을 참고하세요.

### 소프트웨어 시계, HZ, 지피

시간 제한을 설정하는 여러 시스템 콜(예: [select(2)](select.2.md), [sigtimedwait(2)](https://man7.org/linux/man-pages/man2/sigtimedwait.2.html))과 CPU 시간을 측정하는 시스템 콜(예: [getrusage(2)](https://man7.org/linux/man-pages/man2/getrusage.2.html))의 정확도는 *소프트웨어 시계*의 해상도에 의해 제한됩니다. 소프트웨어 시계는 커널이 유지하는 시계로 *지피(jiffy)* 단위로 시간을 측정합니다. 지피의 크기는 커널 상수 `HZ`의 값으로 결정됩니다.

`HZ`의 값은 커널 버전과 하드웨어 플랫폼에 따라 다릅니다. i386에서 상황은 다음과 같습니다. 2.4.x까지의 커널에서 HZ는 100이었고 지피 값은 0.01초였습니다. 2.6.0부터 HZ가 1000으로 높아져 지피는 0.001초가 되었습니다. 커널 2.6.13부터 HZ 값은 커널 구성 매개변수이며 100, 250(기본값), 1000이 될 수 있고, 이에 따른 지피 값은 각각 0.01초, 0.004초, 0.001초입니다. 커널 2.6.20부터는 또 하나의 주파수인 300을 사용할 수 있습니다. 이 수는 일반적인 비디오 프레임 속도(PAL, 25HZ; NTSC, 30HZ)로 나누어떨어집니다.

[times(2)](https://man7.org/linux/man-pages/man2/times.2.html) 시스템 콜은 특별한 경우입니다. 이 시스템 콜은 커널 상수 `USER_HZ`로 정의된 단위로 시간을 보고합니다. 사용자 공간 애플리케이션은 `sysconf(_SC_CLK_TCK)`를 사용해 이 상수의 값을 알 수 있습니다.

### 시스템 시계와 프로세스 시계; 시간 네임스페이스

커널은 여러 종류의 경과 시간과 가상 시간(즉, 소비된 CPU 시간)을 측정하는 다양한 시계를 지원합니다. 이 시계들은 [clock_gettime(2)](https://man7.org/linux/man-pages/man2/clock_gettime.2.html)에 설명되어 있습니다. 몇몇 시계는 [clock_settime(2)](https://man7.org/linux/man-pages/man2/clock_settime.2.html)을 사용해 설정할 수 있습니다. 특정 시계의 값은 시간 네임스페이스에 의해 가상화됩니다. [time_namespaces(7)](https://man7.org/linux/man-pages/man7/time_namespaces.7.html)를 참고하세요.

### 고해상도 타이머

Linux 2.6.21 이전에는 타이머와 수면 시스템 콜(아래 참고)의 정확도도 지피의 크기에 의해 제한되었습니다.

Linux 2.6.21부터 Linux는 고해상도 타이머(HRT)를 지원하며, `CONFIG_HIGH_RES_TIMERS`를 통해 선택적으로 구성할 수 있습니다. HRT를 지원하는 시스템에서는 수면과 타이머 시스템 콜의 정확도가 더 이상 지피에 제약되지 않으며, 하드웨어가 허용하는 만큼 정확할 수 있습니다(현대 하드웨어에서는 마이크로초 정확도가 일반적입니다). 고해상도 타이머가 지원되는지는 [clock_getres(2)](https://man7.org/linux/man-pages/man2/clock_getres.2.html) 호출이 반환하는 해상도를 확인하거나 `/proc/timer_list`의 "resolution" 항목을 보면 알 수 있습니다.

HRT가 모든 하드웨어 아키텍처에서 지원되는 것은 아닙니다. (x86, arm, powerpc 등에서 지원됩니다.)

### Epoch

UNIX 시스템은 시간을 *Epoch*, 즉 1970-01-01 00:00:00 +0000 (UTC)부터의 초로 나타냅니다.

프로그램은 Epoch부터 경과한 시간(초와 나노초)을 반환하는 [clock_gettime(2)](https://man7.org/linux/man-pages/man2/clock_gettime.2.html) `CLOCK_REALTIME` 시계를 통해 *달력 시간*(calendar time)을 알 수 있습니다. [time(2)](https://man7.org/linux/man-pages/man2/time.2.html)도 비슷한 정보를 제공하지만 초 단위의 정확도만 제공합니다. 시스템 시간은 [clock_settime(2)](https://man7.org/linux/man-pages/man2/clock_settime.2.html)을 사용해 변경할 수 있습니다.

### 분해된 시간

일부 라이브러리 함수는 *tm* 타입의 구조체를 사용해, 시간 값을 별개의 구성 요소(연, 월, 일, 시, 분, 초 등)로 나누어 저장하는 *분해된 시간*(broken-down time)을 나타냅니다. 이 구조체는 [ctime(3)](https://man7.org/linux/man-pages/man3/ctime.3.html)에 설명되어 있으며, 여기에는 달력 시간과 분해된 시간 사이를 변환하는 함수도 설명되어 있습니다. 분해된 시간과 출력 가능한 시간 문자열 표현 사이를 변환하는 함수는 [ctime(3)](https://man7.org/linux/man-pages/man3/ctime.3.html), [strftime(3)](https://man7.org/linux/man-pages/man3/strftime.3.html), [strptime(3)](https://man7.org/linux/man-pages/man3/strptime.3.html)에 설명되어 있습니다.

### 수면과 타이머 설정

여러 시스템 콜과 함수를 사용하면 프로그램이 지정된 시간 동안 수면(실행 중단)할 수 있습니다. [nanosleep(2)](https://man7.org/linux/man-pages/man2/nanosleep.2.html), [clock_nanosleep(2)](https://man7.org/linux/man-pages/man2/clock_nanosleep.2.html), [sleep(3)](https://man7.org/linux/man-pages/man3/sleep.3.html)을 참고하세요.

여러 시스템 콜을 사용하면 프로세스가 미래의 어떤 시점에 만료되고 선택적으로 일정 간격으로 반복되는 타이머를 설정할 수 있습니다. [alarm(2)](https://man7.org/linux/man-pages/man2/alarm.2.html), [getitimer(2)](https://man7.org/linux/man-pages/man2/getitimer.2.html), [timerfd_create(2)](https://man7.org/linux/man-pages/man2/timerfd_create.2.html), [timer_create(2)](https://man7.org/linux/man-pages/man2/timer_create.2.html)를 참고하세요.

### 타이머 여유

Linux 2.6.28부터 스레드의 "타이머 여유(timer slack)" 값을 제어할 수 있습니다. 타이머 여유는 시간 제한을 두고 블록되는 특정 시스템 콜을 깨우는 것을 커널이 지연할 수 있는 시간의 길이입니다. 이 지연을 허용하면 커널이 깨우기 이벤트를 합칠 수 있으므로, 시스템 깨우기 횟수를 줄이고 전력을 절약할 수 있습니다. 자세한 내용은 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html)의 `PR_SET_TIMERSLACK` 설명을 참고하세요.

## 함께 보기

[date(1)](https://man7.org/linux/man-pages/man1/date.1.html), [time(1)](https://man7.org/linux/man-pages/man1/time.1.html), [timeout(1)](https://man7.org/linux/man-pages/man1/timeout.1.html), [adjtimex(2)](https://man7.org/linux/man-pages/man2/adjtimex.2.html), [alarm(2)](https://man7.org/linux/man-pages/man2/alarm.2.html), [clock_gettime(2)](https://man7.org/linux/man-pages/man2/clock_gettime.2.html), [clock_nanosleep(2)](https://man7.org/linux/man-pages/man2/clock_nanosleep.2.html), [getitimer(2)](https://man7.org/linux/man-pages/man2/getitimer.2.html), [getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html), [getrusage(2)](https://man7.org/linux/man-pages/man2/getrusage.2.html), [gettimeofday(2)](https://man7.org/linux/man-pages/man2/gettimeofday.2.html), [nanosleep(2)](https://man7.org/linux/man-pages/man2/nanosleep.2.html), [stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html), [time(2)](https://man7.org/linux/man-pages/man2/time.2.html), [timer_create(2)](https://man7.org/linux/man-pages/man2/timer_create.2.html), [timerfd_create(2)](https://man7.org/linux/man-pages/man2/timerfd_create.2.html), [times(2)](https://man7.org/linux/man-pages/man2/times.2.html), [utime(2)](https://man7.org/linux/man-pages/man2/utime.2.html), [adjtime(3)](https://man7.org/linux/man-pages/man3/adjtime.3.html), [clock(3)](https://man7.org/linux/man-pages/man3/clock.3.html), [clock_getcpuclockid(3)](https://man7.org/linux/man-pages/man3/clock_getcpuclockid.3.html), [ctime(3)](https://man7.org/linux/man-pages/man3/ctime.3.html), [ntp_adjtime(3)](https://man7.org/linux/man-pages/man3/ntp_adjtime.3.html), [ntp_gettime(3)](https://man7.org/linux/man-pages/man3/ntp_gettime.3.html), [pthread_getcpuclockid(3)](https://man7.org/linux/man-pages/man3/pthread_getcpuclockid.3.html), [sleep(3)](https://man7.org/linux/man-pages/man3/sleep.3.html), [strftime(3)](https://man7.org/linux/man-pages/man3/strftime.3.html), [strptime(3)](https://man7.org/linux/man-pages/man3/strptime.3.html), [timeradd(3)](https://man7.org/linux/man-pages/man3/timeradd.3.html), [usleep(3)](https://man7.org/linux/man-pages/man3/usleep.3.html), [rtc(4)](https://man7.org/linux/man-pages/man4/rtc.4.html), [time_namespaces(7)](https://man7.org/linux/man-pages/man7/time_namespaces.7.html), [hwclock(8)](https://man7.org/linux/man-pages/man8/hwclock.8.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
time(7) 2020-04-11
https://man7.org/linux/man-pages/man7/time.7.html

Copyright (c) 2006 by Michael Kerrisk <mtk.manpages@gmail.com>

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

2008-06-24, mtk: added some details about where jiffies come into
    play; added section on high-resolution timers.
```
