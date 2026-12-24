<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/management/troubleshooting/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 문제 해결

Redis에 문제가 있나요? 여기서 시작하세요.

이 페이지는 Redis에 문제가 있을 때 무엇을 해야 하는지 도움을 주기 위한 것입니다. 사람들이 문제를 혼자 떠안게 두고 싶지 않으므로, 문제를 겪는 사람들을 돕는 것도 Redis 프로젝트의 일부입니다.

- 한동안 유휴 상태인 것처럼 보이는 등 Redis에 **지연 시간 문제**가 있으면 [Redis 지연 시간 문제 해결 가이드](optimization/latency.md)를 읽어 보세요.
- Redis 안정 릴리스는 보통 매우 안정적입니다. 하지만 드물게 **비정상 종료를 겪는** 경우, 디버깅 정보를 제공하면 개발자가 훨씬 더 많은 도움을 줄 수 있습니다. [Redis 디버깅 가이드](debugging.md)를 읽어 보세요.
- 사용자가 겪은 Redis 비정상 종료가 실제로는 **고장 난 RAM**이 있는 서버 때문으로 밝혀진 사례가 오랫동안 많았습니다. 시스템에서 Redis가 안정적이지 않으면 **redis-server --test-memory**를 사용하여 RAM을 테스트하세요. Redis에 내장된 메모리 테스트는 빠르고 꽤 신뢰할 수 있지만, 가능하면 서버를 재부팅하고 [memtest86](http://memtest86.com)을 사용하세요.

그 밖의 모든 문제는 [Redis Google Group](http://groups.google.com/group/redis-db)에 메시지를 남겨 주세요. 기꺼이 도와드리겠습니다.

[Redis Discord 서버](https://discord.gg/redis)에서도 도움을 받을 수 있습니다.

### Redis 3.0.x, 2.8.x, 2.6.x의 알려진 치명적인 버그 목록

치명적인 버그 목록은 다음 변경 로그를 참고하세요.

- [Redis 3.0 변경 로그](https://raw.githubusercontent.com/redis/redis/3.0/00-RELEASENOTES)
- [Redis 2.8 변경 로그](https://raw.githubusercontent.com/redis/redis/2.8/00-RELEASENOTES)
- [Redis 2.6 변경 로그](https://raw.githubusercontent.com/redis/redis/2.6/00-RELEASENOTES)

중요한 수정이 포함된 릴리스를 더 쉽게 찾으려면 각 패치 릴리스의 *업그레이드 긴급도(upgrade urgency)* 수준을 확인하세요.

### Redis에 영향을 주는 알려진 Linux 관련 버그 목록

- Ubuntu 10.04와 10.10에는 성능 문제를 일으킬 수 있는 [버그](https://bugs.launchpad.net/ubuntu/+source/linux/+bug/666211)가 있습니다. 이러한 배포판과 함께 제공되는 기본 커널은 권장하지 않습니다. 이 버그는 EC2 인스턴스에 영향을 준 것으로 보고되었지만, 일부 사용자는 서버에 대한 영향도 언급했습니다.
- Xen 하이퍼바이저의 특정 버전은 fork() 성능이 낮은 것으로 보고되었습니다. 자세한 내용은 [지연 시간 페이지](optimization/latency.md)를 참고하세요.
