<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/management/debugging/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 디버깅

Redis 서버 프로세스 디버깅 가이드

Redis는 안정성을 중시하여 개발됩니다. 릴리스마다 비정상 종료가 없는 안정적인 제품을 경험할 수 있도록 최선을 다하고 있습니다. 하지만 Redis 프로세스 자체를 디버깅해야 한다면 계속 읽어 보세요.

Redis는 비정상 종료될 때 무슨 일이 있었는지에 대한 상세한 보고서를 생성합니다. 하지만 때로는 비정상 종료 보고서를 보는 것만으로는 충분하지 않고, Redis 핵심 팀이 독자적으로 문제를 재현할 수도 없습니다. 이 시나리오에서는 문제를 재현할 수 있는 사용자의 도움이 필요합니다.

이 가이드에서는 GDB를 사용하여 Redis 개발자가 버그를 더 쉽게 추적하는 데 필요한 정보를 제공하는 방법을 보여 줍니다.

## GDB란 무엇인가요?

GDB는 Gnu 디버거로, 다른 프로그램의 내부 상태를 검사할 수 있는 프로그램입니다. 버그를 추적하고 수정하는 일은 대개 버그가 발생하는 순간의 프로그램 상태에 대한 정보를 더 많이 모으는 과정이므로, GDB는 매우 유용한 도구입니다.

GDB는 두 가지 방법으로 사용할 수 있습니다.

- 실행 중인 프로그램에 연결하여 런타임에 그 상태를 검사할 수 있습니다.
- *코어 파일*을 사용하여 이미 종료된 프로그램의 상태를 검사할 수 있습니다. 코어 파일은 프로그램이 실행되던 당시의 메모리 이미지입니다.

Redis 버그를 조사하는 관점에서는 이 두 가지 GDB 모드를 모두 사용해야 합니다. 버그를 재현할 수 있는 사용자는 실행 중인 Redis 인스턴스에 GDB를 연결하고, 비정상 종료가 발생하면 `core` 파일을 만듭니다. 그러면 개발자가 이 파일을 사용하여 비정상 종료 당시의 Redis 내부를 검사합니다.

이렇게 하면 개발자는 사용자의 도움 없이 자신의 컴퓨터에서 모든 검사를 수행할 수 있고, 사용자는 프로덕션 환경에서 자유롭게 Redis를 다시 시작할 수 있습니다.

## 최적화 없이 Redis 컴파일하기

기본적으로 Redis는 `-O2` 스위치로 컴파일되며, 이는 컴파일러 최적화가 활성화된다는 의미입니다. 이렇게 하면 Redis 실행 파일이 더 빨라지지만, 동시에 (다른 모든 프로그램과 마찬가지로) GDB를 사용하여 Redis를 검사하기가 더 어려워집니다.

(일반 `make` 명령만 사용하는 대신) `make noopt` 명령을 사용하여 최적화 없이 컴파일한 Redis에 GDB를 연결하는 것이 더 좋습니다. 하지만 이미 프로덕션에서 Redis를 실행 중이고 다시 컴파일하고 다시 시작하는 것이 문제를 일으킨다면 그럴 필요는 없습니다. GDB는 최적화를 적용하여 컴파일한 실행 파일에서도 동작합니다.

최적화 없이 Redis를 컴파일할 때의 성능 손실을 지나치게 걱정할 필요는 없습니다. Redis는 CPU 사용이 큰 병목이 되는 프로그램이 아니므로, 이것이 사용자 환경에서 문제를 일으킬 가능성은 낮습니다.

## 실행 중인 프로세스에 GDB 연결하기

이미 실행 중인 Redis 서버가 있으면 GDB를 연결할 수 있습니다. 그러면 Redis가 비정상 종료될 때 내부를 검사하는 것과 `core dump` 파일을 생성하는 것이 모두 가능합니다.

Redis 프로세스에 GDB를 연결한 후에도 프로세스는 성능 손실 없이 평소처럼 계속 실행되므로, 이는 위험한 절차가 아닙니다.

GDB를 연결하려면 먼저 실행 중인 Redis 인스턴스의 *프로세스 ID*(프로세스의 *pid*)가 필요합니다. `redis-cli`를 사용하여 쉽게 얻을 수 있습니다.

```
$ redis-cli info | grep process_id
process_id:58414
```

위 예제에서 프로세스 ID는 **58414**입니다.

Redis 서버에 로그인합니다.

(선택 사항이지만 권장) **screen**, **tmux** 또는 ssh 연결이 타임아웃되어도 GDB 세션이 닫히지 않게 해 주는 다른 프로그램을 시작합니다. screen에 대한 자세한 내용은 [이 글](http://www.linuxjournal.com/article/6340)에서 알아볼 수 있습니다.

다음을 입력하여 실행 중인 Redis 서버에 GDB를 연결합니다.

```
$ gdb <path-to-redis-executable> <pid>
```

예를 들면 다음과 같습니다.

```
$ gdb /usr/local/bin/redis-server 58414
```

GDB가 시작되어 실행 중인 서버에 연결되고 다음과 비슷한 내용을 출력합니다.

```
Reading symbols for shared libraries + done
0x00007fff8d4797e6 in epoll_wait ()
(gdb)
```

이 시점에서 GDB는 연결되었지만 **Redis 인스턴스는 GDB에 의해 멈춰 있습니다**. Redis 인스턴스가 실행을 계속하게 하려면 GDB 프롬프트에 **continue**를 입력하고 Enter 키를 누르면 됩니다.

```
(gdb) continue
Continuing.
```

완료되었습니다! 이제 Redis 인스턴스에 GDB가 연결되었습니다. 이제 다음 비정상 종료를 기다리면 됩니다. :)

이제 screen/tmux 세션에서 GDB를 실행하고 있다면 **Ctrl-a a** 키 조합을 눌러 세션에서 분리할 때입니다.

## 비정상 종료 후

Redis에는 세그멘테이션 오류(즉, 심각한 비정상 종료)를 시뮬레이션하는 `DEBUG SEGFAULT` 명령이 있습니다(물론 실제 프로덕션 인스턴스에는 사용하지 마세요!). 이 명령을 사용하여 제 인스턴스를 비정상 종료시켜 GDB 쪽에서 무슨 일이 일어나는지 보여 드리겠습니다.

```
(gdb) continue
Continuing.

Program received signal EXC_BAD_ACCESS, Could not access memory.
Reason: KERN_INVALID_ADDRESS at address: 0xffffffffffffffff
debugCommand (c=0x7ffc32005000) at debug.c:220
220         *((char*)-1) = 'x';
```

보시다시피 GDB는 Redis가 비정상 종료된 것을 감지했으며, 비정상 종료를 일으킨 파일 이름과 줄 번호까지 보여 줄 수 있었습니다. 이는 이미 (함수 이름과 바이너리 오프셋만 포함하는) Redis 비정상 종료 보고서의 역추적보다 훨씬 낫습니다.

## 스택 추적 얻기

먼저 할 일은 GDB로 전체 스택 추적을 얻는 것입니다. **bt** 명령을 사용하면 간단합니다.

```
(gdb) bt
#0  debugCommand (c=0x7ffc32005000) at debug.c:220
#1  0x000000010d246d63 in call (c=0x7ffc32005000) at redis.c:1163
#2  0x000000010d247290 in processCommand (c=0x7ffc32005000) at redis.c:1305
#3  0x000000010d251660 in processInputBuffer (c=0x7ffc32005000) at networking.c:959
#4  0x000000010d251872 in readQueryFromClient (el=0x0, fd=5, privdata=0x7fff76f1c0b0, mask=220924512) at networking.c:1021
#5  0x000000010d243523 in aeProcessEvents (eventLoop=0x7fff6ce408d0, flags=220829559) at ae.c:352
#6  0x000000010d24373b in aeMain (eventLoop=0x10d429ef0) at ae.c:397
#7  0x000000010d2494ff in main (argc=1, argv=0x10d2b2900) at redis.c:2046
```

이렇게 하면 역추적이 표시되지만, **info registers** 명령을 사용하여 프로세서 레지스터도 덤프해야 합니다.

```
(gdb) info registers
rax            0x0  0
rbx            0x7ffc32005000   140721147367424
rcx            0x10d2b0a60  4515891808
rdx            0x7fff76f1c0b0   140735188943024
rsi            0x10d299777  4515796855
rdi            0x0  0
rbp            0x7fff6ce40730   0x7fff6ce40730
rsp            0x7fff6ce40650   0x7fff6ce40650
r8             0x4f26b3f7   1327936503
r9             0x7fff6ce40718   140735020271384
r10            0x81 129
r11            0x10d430398  4517462936
r12            0x4b7c04f8babc0  1327936503000000
r13            0x10d3350a0  4516434080
r14            0x10d42d9f0  4517452272
r15            0x10d430398  4517462936
rip            0x10d26cfd4  0x10d26cfd4 <debugCommand+68>
eflags         0x10246  66118
cs             0x2b 43
ss             0x0  0
ds             0x0  0
es             0x0  0
fs             0x0  0
gs             0x0  0
```

버그 보고서에 이 두 출력을 **반드시 모두 포함**하세요.

## 코어 파일 얻기

다음 단계는 코어 덤프, 즉 실행 중인 Redis 프로세스의 메모리 이미지를 생성하는 것입니다. 이 작업은 `gcore` 명령을 사용하여 수행합니다.

```
(gdb) gcore
Saved corefile core.58414
```

이제 Redis 개발자에게 보낼 코어 덤프가 준비되었습니다. 하지만 여기에는 비정상 종료 당시 Redis 인스턴스 안에 있던 모든 데이터가 포함되어 있다는 점을 **이해하는 것이 중요합니다**. Redis 개발자는 다른 누구와도 그 내용을 공유하지 않으며 디버깅 목적으로 더 이상 사용하지 않게 되는 즉시 파일을 삭제하겠지만, 코어 파일을 보내는 것은 데이터를 보내는 것임을 유의하세요.

## 개발자에게 보낼 내용

마지막으로 다음을 모두 Redis 핵심 팀에 보내면 됩니다.

- 사용 중인 Redis 실행 파일
- **bt** 명령이 생성한 스택 추적과 레지스터 덤프
- gdb로 생성한 코어 파일
- 사용 중인 운영 체제와 GCC 버전, Redis 버전에 대한 정보

## 감사합니다

여러분의 도움은 매우 중요합니다! 많은 문제는 이 방법으로만 추적할 수 있습니다. 감사합니다!
