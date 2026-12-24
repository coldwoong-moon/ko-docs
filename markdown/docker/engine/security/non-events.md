<!-- 원문: https://docs.docker.com/engine/security/non-events/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 보안 비사건

이 페이지는 Docker가 완화한 보안 취약점을 나열합니다. Docker 컨테이너에서 실행되는 프로세스는 수정되기 전에도 이런 버그에 취약하지 않았습니다. 이는 권한을 추가하지 않고 컨테이너를 실행하거나 `--privileged`로 실행하지 않는다고 가정합니다.

아래 목록은 결코 완전하지 않습니다. 보안 검토의 관심을 끌어 취약점이 공개된 것을 저희가 실제로 알아차린 몇몇 버그의 표본일 뿐입니다. 아마도 보고되지 않은 버그가 보고된 버그보다 훨씬 많을 것입니다. 다행히 Docker는 apparmor, seccomp, 권한 제거를 통해 기본적으로 안전한 방식을 취하므로, 알려진 버그와 마찬가지로 알려지지 않은 버그도 완화할 가능성이 높습니다.

완화된 버그는 다음과 같습니다.

* [CVE-2013-1956](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2013-1956), [1957](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2013-1957), [1958](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2013-1958), [1959](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2013-1959), [1979](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2013-1979), [CVE-2014-4014](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2014-4014), [5206](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2014-5206), [5207](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2014-5207), [7970](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2014-7970), [7975](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2014-7975), [CVE-2015-2925](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2015-2925), [8543](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2015-8543), [CVE-2016-3134](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2016-3134), [3135](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2016-3135) 등: 비특권 사용자 네임스페이스가 도입되면서, 이전에는 루트 전용이던 `mount()` 같은 시스템 호출에 비특권 사용자가 정당하게 접근할 수 있게 되어 이들이 이용할 수 있는 공격 표면이 크게 늘었습니다. 이 CVE는 모두 사용자 네임스페이스 도입으로 생긴 보안 취약점의 예입니다. Docker는 사용자 네임스페이스를 사용해 컨테이너를 설정할 수 있지만, 기본 seccomp 프로파일을 통해 컨테이너 안의 프로세스가 자체 중첩 네임스페이스를 만들지 못하게 하므로 이런 취약점을 악용할 수 없습니다.
* [CVE-2014-0181](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2014-0181), [CVE-2015-3339](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2015-3339): setuid 바이너리가 있어야 하는 버그입니다. Docker는 `NO_NEW_PRIVS` 프로세스 플래그와 다른 메커니즘을 통해 컨테이너 안의 setuid 바이너리를 비활성화합니다.
* [CVE-2014-4699](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2014-4699): `ptrace()`의 버그로 권한 상승이 가능했습니다. Docker는 apparmor, seccomp, `CAP_PTRACE` 제거를 통해 컨테이너 안에서 `ptrace()`를 비활성화합니다. 보호 계층이 세 겹입니다!
* [CVE-2014-9529](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2014-9529): 조작된 일련의 `keyctl()` 호출이 커널 DoS / 메모리 손상을 일으킬 수 있었습니다. Docker는 seccomp를 사용해 컨테이너 안에서 `keyctl()`을 비활성화합니다.
* [CVE-2015-3214](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2015-3214), [4036](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2015-4036): 게스트 OS 사용자가 호스트 OS에서 코드를 실행할 수 있게 하는 일반적인 가상화 드라이버의 버그입니다. 악용하려면 게스트에서 가상화 장치에 접근해야 합니다. Docker는 `--privileged` 없이 실행하면 이런 장치에 대한 직접 접근을 숨깁니다. 흥미롭게도 이는 VM이 컨테이너보다 "더 안전하다"는 통념과 달리 컨테이너가 VM보다 "더 안전한" 사례로 보입니다.
* [CVE-2016-0728](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2016-0728): 조작된 `keyctl()` 호출로 인한 해제 후 사용(use-after-free)이 권한 상승으로 이어질 수 있었습니다. Docker는 기본 seccomp 프로파일을 사용해 컨테이너 안에서 `keyctl()`을 비활성화합니다.
* [CVE-2016-2383](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2016-2383): seccomp 필터 같은 것을 표현하는 데 사용되는 특수한 커널 내 DSL인 eBPF의 버그로 커널 메모리를 임의로 읽을 수 있었습니다. `bpf()` 시스템 호출은 (아이러니하게도) seccomp를 사용해 Docker 컨테이너 안에서 차단됩니다.
* [CVE-2016-3134](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2016-3134), [4997](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2016-4997), [4998](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2016-4998): `IPT_SO_SET_REPLACE`, `ARPT_SO_SET_REPLACE`, `ARPT_SO_SET_REPLACE`를 사용한 setsockopt의 버그로 메모리 손상 / 로컬 권한 상승이 발생했습니다. 이 인수는 Docker가 기본적으로 허용하지 않는 `CAP_NET_ADMIN`으로 차단됩니다.

완화되지 않은 버그는 다음과 같습니다.

* [CVE-2015-3290](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2015-3290), [5157](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2015-5157): 커널의 마스크 불가능 인터럽트 처리에 있는 버그로 권한 상승이 가능했습니다. `modify_ldt()` 시스템 호출이 현재 seccomp로 차단되지 않으므로 Docker 컨테이너에서 악용될 수 있습니다.
* [CVE-2016-5195](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2016-5195): Linux 커널의 메모리 하위 시스템이 비공개 읽기 전용 메모리 매핑의 기록 시 복사(COW) 해제를 처리하는 방식에서 경쟁 상태가 발견되었습니다. 이로 인해 권한이 없는 로컬 사용자가 읽기 전용 메모리에 대한 쓰기 권한을 얻을 수 있었습니다. "dirty COW"라고도 합니다. *부분적 완화:* 일부 운영 체제에서는 `ptrace`에 대한 seccomp 필터링과 `/proc/self/mem`이 읽기 전용이라는 사실이 결합되어 이 취약점이 완화됩니다.
