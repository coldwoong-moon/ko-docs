<!-- 원문: https://docs.python.org/3.15/library/asyncio-llapi-index.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 저수준 API 색인

이 페이지는 모든 저수준 asyncio API를 나열합니다.

## 이벤트 루프 얻기

|  |  |
| --- | --- |
| [`asyncio.get_running_loop()`](asyncio-eventloop.md#asyncio.get_running_loop "asyncio.get_running_loop") | 실행 중인 이벤트 루프를 가져오는 데 **선호되는** 함수. |
| [`asyncio.get_event_loop()`](asyncio-eventloop.md#asyncio.get_event_loop "asyncio.get_event_loop") | 이벤트 루프 인스턴스를 가져옵니다 (실행 중이거나 현재 정책을 통해 현재). |
| [`asyncio.set_event_loop()`](asyncio-eventloop.md#asyncio.set_event_loop "asyncio.set_event_loop") | 현재 정책을 통해 현재 이벤트 루프를 설정합니다. |
| [`asyncio.new_event_loop()`](asyncio-eventloop.md#asyncio.new_event_loop "asyncio.new_event_loop") | 새 이벤트 루프를 만듭니다. |

예제

- [asyncio.get_running_loop() 사용하기](asyncio-future.md#asyncio-example-future).

## 이벤트 루프 메서드

[이벤트 루프 메서드](asyncio-eventloop.md#asyncio-event-loop-methods)에 관한 주 설명서 절도 참조하십시오.

수명주기

|  |  |
| --- | --- |
| [`loop.run_until_complete()`](asyncio-eventloop.md#asyncio.loop.run_until_complete "asyncio.loop.run_until_complete") | 완료할 때까지 퓨처/태스크/어웨이터블을 실행합니다. |
| [`loop.run_forever()`](asyncio-eventloop.md#asyncio.loop.run_forever "asyncio.loop.run_forever") | 이벤트 루프를 영원히 실행합니다. |
| [`loop.stop()`](asyncio-eventloop.md#asyncio.loop.stop "asyncio.loop.stop") | 이벤트 루프를 중지합니다. |
| [`loop.close()`](asyncio-eventloop.md#asyncio.loop.close "asyncio.loop.close") | 이벤트 루프를 닫습니다. |
| [`loop.is_running()`](asyncio-eventloop.md#asyncio.loop.is_running "asyncio.loop.is_running") | 이벤트 루프가 실행 중이면 `True`를 반환합니다. |
| [`loop.is_closed()`](asyncio-eventloop.md#asyncio.loop.is_closed "asyncio.loop.is_closed") | 이벤트 루프가 닫혔으면 `True`를 반환합니다. |
| `await` [`loop.shutdown_asyncgens()`](asyncio-eventloop.md#asyncio.loop.shutdown_asyncgens "asyncio.loop.shutdown_asyncgens") | 비동기 제너레이터를 닫습니다. |

디버깅

|  |  |
| --- | --- |
| [`loop.set_debug()`](asyncio-eventloop.md#asyncio.loop.set_debug "asyncio.loop.set_debug") | 디버그 모드를 활성화 또는 비활성화합니다. |
| [`loop.get_debug()`](asyncio-eventloop.md#asyncio.loop.get_debug "asyncio.loop.get_debug") | 현재의 디버그 모드를 얻습니다. |

콜백 예약하기

|  |  |
| --- | --- |
| [`loop.call_soon()`](asyncio-eventloop.md#asyncio.loop.call_soon "asyncio.loop.call_soon") | 콜백을 곧 호출합니다. |
| [`loop.call_soon_threadsafe()`](asyncio-eventloop.md#asyncio.loop.call_soon_threadsafe "asyncio.loop.call_soon_threadsafe") | 스레드 안전한 [`loop.call_soon()`](asyncio-eventloop.md#asyncio.loop.call_soon "asyncio.loop.call_soon")의 변형입니다. |
| [`loop.call_later()`](asyncio-eventloop.md#asyncio.loop.call_later "asyncio.loop.call_later") | 주어진 시간 *후*에 콜백을 호출합니다. |
| [`loop.call_at()`](asyncio-eventloop.md#asyncio.loop.call_at "asyncio.loop.call_at") | 주어진 시간 *에* 콜백을 호출합니다. |

스레드/인터프리터/프로세스 풀

|  |  |
| --- | --- |
| `await` [`loop.run_in_executor()`](asyncio-eventloop.md#asyncio.loop.run_in_executor "asyncio.loop.run_in_executor") | [`concurrent.futures`](concurrent.futures.md#module-concurrent.futures "concurrent.futures: Execute computations concurrently using threads or processes.") 실행기에서 CPU-병목이나 다른 블로킹 함수를 실행합니다. |
| [`loop.set_default_executor()`](asyncio-eventloop.md#asyncio.loop.set_default_executor "asyncio.loop.set_default_executor") | [`loop.run_in_executor()`](asyncio-eventloop.md#asyncio.loop.run_in_executor "asyncio.loop.run_in_executor")의 기본 실행기를 설정합니다. |

태스크와 퓨처

|  |  |
| --- | --- |
| [`loop.create_future()`](asyncio-eventloop.md#asyncio.loop.create_future "asyncio.loop.create_future") | [`Future`](asyncio-future.md#asyncio.Future "asyncio.Future") 객체를 만듭니다. |
| [`loop.create_task()`](asyncio-eventloop.md#asyncio.loop.create_task "asyncio.loop.create_task") | 코루틴을 [`Task`](asyncio-task.md#asyncio.Task "asyncio.Task")로 예약합니다. |
| [`loop.set_task_factory()`](asyncio-eventloop.md#asyncio.loop.set_task_factory "asyncio.loop.set_task_factory") | [`loop.create_task()`](asyncio-eventloop.md#asyncio.loop.create_task "asyncio.loop.create_task")가 [`태스크`](asyncio-task.md#asyncio.Task "asyncio.Task")를 만드는데 사용하는 팩토리를 설정합니다. |
| [`loop.get_task_factory()`](asyncio-eventloop.md#asyncio.loop.get_task_factory "asyncio.loop.get_task_factory") | [`loop.create_task()`](asyncio-eventloop.md#asyncio.loop.create_task "asyncio.loop.create_task")가 [`태스크`](asyncio-task.md#asyncio.Task "asyncio.Task")를 만드는데 사용하는 팩토리를 얻습니다. |

DNS

|  |  |
| --- | --- |
| `await` [`loop.getaddrinfo()`](asyncio-eventloop.md#asyncio.loop.getaddrinfo "asyncio.loop.getaddrinfo") | [`socket.getaddrinfo()`](socket.md#socket.getaddrinfo "socket.getaddrinfo")의 비동기 버전. |
| `await` [`loop.getnameinfo()`](asyncio-eventloop.md#asyncio.loop.getnameinfo "asyncio.loop.getnameinfo") | [`socket.getnameinfo()`](socket.md#socket.getnameinfo "socket.getnameinfo")의 비동기 버전. |

네트워킹과 IPC

|  |  |
| --- | --- |
| `await` [`loop.create_connection()`](asyncio-eventloop.md#asyncio.loop.create_connection "asyncio.loop.create_connection") | TCP 연결을 엽니다. |
| `await` [`loop.create_server()`](asyncio-eventloop.md#asyncio.loop.create_server "asyncio.loop.create_server") | TCP 서버를 만듭니다. |
| `await` [`loop.create_unix_connection()`](asyncio-eventloop.md#asyncio.loop.create_unix_connection "asyncio.loop.create_unix_connection") | 유닉스 소켓 연결을 엽니다. |
| `await` [`loop.create_unix_server()`](asyncio-eventloop.md#asyncio.loop.create_unix_server "asyncio.loop.create_unix_server") | Unix 소켓 서버를 만듭니다. |
| `await` [`loop.connect_accepted_socket()`](asyncio-eventloop.md#asyncio.loop.connect_accepted_socket "asyncio.loop.connect_accepted_socket") | [`socket`](socket.md#socket.socket "socket.socket")을 `(transport, protocol)` 쌍으로 감쌉니다. |
| `await` [`loop.create_datagram_endpoint()`](asyncio-eventloop.md#asyncio.loop.create_datagram_endpoint "asyncio.loop.create_datagram_endpoint") | 데이터 그램 (UDP) 연결을 엽니다. |
| `await` [`loop.sendfile()`](asyncio-eventloop.md#asyncio.loop.sendfile "asyncio.loop.sendfile") | 트랜스포트를 통해 파일을 보냅니다. |
| `await` [`loop.start_tls()`](asyncio-eventloop.md#asyncio.loop.start_tls "asyncio.loop.start_tls") | 기존 연결을 TLS로 업그레이드합니다. |
| `await` [`loop.connect_read_pipe()`](asyncio-eventloop.md#asyncio.loop.connect_read_pipe "asyncio.loop.connect_read_pipe") | 파이프의 읽기 끝을 `(transport, protocol)` 쌍으로 감쌉니다. |
| `await` [`loop.connect_write_pipe()`](asyncio-eventloop.md#asyncio.loop.connect_write_pipe "asyncio.loop.connect_write_pipe") | 파이프의 쓰기 끝을 `(transport, protocol)` 쌍으로 감쌉니다. |

소켓

|  |  |
| --- | --- |
| `await` [`loop.sock_recv()`](asyncio-eventloop.md#asyncio.loop.sock_recv "asyncio.loop.sock_recv") | [`socket`](socket.md#socket.socket "socket.socket")에서 데이터를 수신합니다. |
| `await` [`loop.sock_recv_into()`](asyncio-eventloop.md#asyncio.loop.sock_recv_into "asyncio.loop.sock_recv_into") | [`socket`](socket.md#socket.socket "socket.socket")에서 데이터를 버퍼로 수신합니다. |
| `await` [`loop.sock_recvfrom()`](asyncio-eventloop.md#asyncio.loop.sock_recvfrom "asyncio.loop.sock_recvfrom") | [`socket`](socket.md#socket.socket "socket.socket")에서 데이터 그램을 수신합니다. |
| `await` [`loop.sock_recvfrom_into()`](asyncio-eventloop.md#asyncio.loop.sock_recvfrom_into "asyncio.loop.sock_recvfrom_into") | [`socket`](socket.md#socket.socket "socket.socket")에서 데이터 그램을 버퍼로 수신합니다. |
| `await` [`loop.sock_sendall()`](asyncio-eventloop.md#asyncio.loop.sock_sendall "asyncio.loop.sock_sendall") | 데이터를 [`socket`](socket.md#socket.socket "socket.socket")으로 보냅니다. |
| `await` [`loop.sock_sendto()`](asyncio-eventloop.md#asyncio.loop.sock_sendto "asyncio.loop.sock_sendto") | 데이터 그램을 [`socket`](socket.md#socket.socket "socket.socket")을 통해 주어진 주소로 보냅니다. |
| `await` [`loop.sock_connect()`](asyncio-eventloop.md#asyncio.loop.sock_connect "asyncio.loop.sock_connect") | [`socket`](socket.md#socket.socket "socket.socket")을 연결합니다. |
| `await` [`loop.sock_accept()`](asyncio-eventloop.md#asyncio.loop.sock_accept "asyncio.loop.sock_accept") | [`socket`](socket.md#socket.socket "socket.socket") 연결을 수락합니다. |
| `await` [`loop.sock_sendfile()`](asyncio-eventloop.md#asyncio.loop.sock_sendfile "asyncio.loop.sock_sendfile") | [`socket`](socket.md#socket.socket "socket.socket")를 통해 파일을 보냅니다. |
| [`loop.add_reader()`](asyncio-eventloop.md#asyncio.loop.add_reader "asyncio.loop.add_reader") | 파일 기술자가 읽기 가능한지 관찰하기 시작합니다. |
| [`loop.remove_reader()`](asyncio-eventloop.md#asyncio.loop.remove_reader "asyncio.loop.remove_reader") | 파일 기술자가 읽기 가능한지 관찰하는 것을 중단합니다. |
| [`loop.add_writer()`](asyncio-eventloop.md#asyncio.loop.add_writer "asyncio.loop.add_writer") | 파일 기술자가 쓰기 가능한지 관찰하기 시작합니다. |
| [`loop.remove_writer()`](asyncio-eventloop.md#asyncio.loop.remove_writer "asyncio.loop.remove_writer") | 파일 기술자가 쓰기 가능한지 관찰하는 것을 중단합니다. |

유닉스 시그널

|  |  |
| --- | --- |
| [`loop.add_signal_handler()`](asyncio-eventloop.md#asyncio.loop.add_signal_handler "asyncio.loop.add_signal_handler") | [`signal`](signal.md#module-signal "signal: Set handlers for asynchronous events.")에 대한 처리기를 추가합니다. |
| [`loop.remove_signal_handler()`](asyncio-eventloop.md#asyncio.loop.remove_signal_handler "asyncio.loop.remove_signal_handler") | [`signal`](signal.md#module-signal "signal: Set handlers for asynchronous events.")에 대한 처리기를 제거합니다. |

서브 프로세스

|  |  |
| --- | --- |
| [`loop.subprocess_exec()`](asyncio-eventloop.md#asyncio.loop.subprocess_exec "asyncio.loop.subprocess_exec") | 서브 프로세스를 스폰합니다. |
| [`loop.subprocess_shell()`](asyncio-eventloop.md#asyncio.loop.subprocess_shell "asyncio.loop.subprocess_shell") | 셸 명령으로 서브 프로세스를 스폰합니다. |

에러 처리

|  |  |
| --- | --- |
| [`loop.call_exception_handler()`](asyncio-eventloop.md#asyncio.loop.call_exception_handler "asyncio.loop.call_exception_handler") | 예외 처리기를 호출합니다. |
| [`loop.set_exception_handler()`](asyncio-eventloop.md#asyncio.loop.set_exception_handler "asyncio.loop.set_exception_handler") | 새로운 예외 처리기를 설정합니다. |
| [`loop.get_exception_handler()`](asyncio-eventloop.md#asyncio.loop.get_exception_handler "asyncio.loop.get_exception_handler") | 현재 예외 처리기를 가져옵니다. |
| [`loop.default_exception_handler()`](asyncio-eventloop.md#asyncio.loop.default_exception_handler "asyncio.loop.default_exception_handler") | 기본 예외 처리기 구현. |

예제

- [asyncio.new_event_loop() 와 loop.run_forever() 사용하기](asyncio-eventloop.md#asyncio-example-lowlevel-helloworld).
- [loop.call_later() 사용하기](asyncio-eventloop.md#asyncio-example-call-later).
- `loop.create_connection()`을 사용하여 [메아리 클라이언트](asyncio-protocol.md#asyncio-example-tcp-echo-client-protocol) 구현하기.
- `loop.create_connection()`을 사용하여 [소켓 연결하기](asyncio-protocol.md#asyncio-example-create-connection).
- [add_reader()를 사용하여 FD에서 읽기 이벤트 관찰하기](asyncio-eventloop.md#asyncio-example-watch-fd).
- [loop.add_signal_handler() 사용하기](asyncio-eventloop.md#asyncio-example-unix-signals).
- [loop.subprocess_exec() 사용하기](asyncio-protocol.md#asyncio-example-subprocess-proto).

## 트랜스포트

모든 트랜스포트는 다음과 같은 메서드를 구현합니다:

|  |  |
| --- | --- |
| [`transport.close()`](asyncio-protocol.md#asyncio.BaseTransport.close "asyncio.BaseTransport.close") | 트랜스포트를 닫습니다. |
| [`transport.is_closing()`](asyncio-protocol.md#asyncio.BaseTransport.is_closing "asyncio.BaseTransport.is_closing") | 트랜스포트가 닫히고 있거나 닫혔으면 `True`를 반환합니다. |
| [`transport.get_extra_info()`](asyncio-protocol.md#asyncio.BaseTransport.get_extra_info "asyncio.BaseTransport.get_extra_info") | 트랜스포트에 대한 정보를 요청합니다. |
| [`transport.set_protocol()`](asyncio-protocol.md#asyncio.BaseTransport.set_protocol "asyncio.BaseTransport.set_protocol") | 새 프로토콜을 설정합니다. |
| [`transport.get_protocol()`](asyncio-protocol.md#asyncio.BaseTransport.get_protocol "asyncio.BaseTransport.get_protocol") | 현재 프로토콜을 돌려줍니다. |

데이터를 받을 수 있는 트랜스포트 (TCP 및 유닉스 연결, 파이프 등). [`loop.create_connection()`](asyncio-eventloop.md#asyncio.loop.create_connection "asyncio.loop.create_connection"), [`loop.create_unix_connection()`](asyncio-eventloop.md#asyncio.loop.create_unix_connection "asyncio.loop.create_unix_connection"), [`loop.connect_read_pipe()`](asyncio-eventloop.md#asyncio.loop.connect_read_pipe "asyncio.loop.connect_read_pipe") 등의 메서드에서 반환됩니다:

트랜스포트 읽기

|  |  |
| --- | --- |
| [`transport.is_reading()`](asyncio-protocol.md#asyncio.ReadTransport.is_reading "asyncio.ReadTransport.is_reading") | 트랜스포트가 수신 중이면 `True`를 반환합니다. |
| [`transport.pause_reading()`](asyncio-protocol.md#asyncio.ReadTransport.pause_reading "asyncio.ReadTransport.pause_reading") | 수신을 일시 정지합니다. |
| [`transport.resume_reading()`](asyncio-protocol.md#asyncio.ReadTransport.resume_reading "asyncio.ReadTransport.resume_reading") | 수신을 재개합니다. |

데이터를 전송할 수 있는 트랜스포트 (TCP와 유닉스 연결, 파이프 등). [`loop.create_connection()`](asyncio-eventloop.md#asyncio.loop.create_connection "asyncio.loop.create_connection"), [`loop.create_unix_connection()`](asyncio-eventloop.md#asyncio.loop.create_unix_connection "asyncio.loop.create_unix_connection"), [`loop.connect_write_pipe()`](asyncio-eventloop.md#asyncio.loop.connect_write_pipe "asyncio.loop.connect_write_pipe") 등의 메서드에서 반환됩니다:

트랜스포트 쓰기

|  |  |
| --- | --- |
| [`transport.write()`](asyncio-protocol.md#asyncio.WriteTransport.write "asyncio.WriteTransport.write") | 데이터를 트랜스포트에 씁니다. |
| [`transport.writelines()`](asyncio-protocol.md#asyncio.WriteTransport.writelines "asyncio.WriteTransport.writelines") | 버퍼들을 트랜스포트에 씁니다. |
| [`transport.can_write_eof()`](asyncio-protocol.md#asyncio.WriteTransport.can_write_eof "asyncio.WriteTransport.can_write_eof") | 트랜스포트가 EOF 전송을 지원하면 [`True`](../builtins/constants.md#True "True")를 반환합니다. |
| [`transport.write_eof()`](asyncio-protocol.md#asyncio.WriteTransport.write_eof "asyncio.WriteTransport.write_eof") | 버퍼 된 데이터를 플러시 한 후 닫고 EOF를 보냅니다. |
| [`transport.abort()`](asyncio-protocol.md#asyncio.WriteTransport.abort "asyncio.WriteTransport.abort") | 즉시 트랜스포트를 닫습니다. |
| [`transport.get_write_buffer_size()`](asyncio-protocol.md#asyncio.WriteTransport.get_write_buffer_size "asyncio.WriteTransport.get_write_buffer_size") | 출력 버퍼의 현재 크기를 돌려줍니다. |
| [`transport.get_write_buffer_limits()`](asyncio-protocol.md#asyncio.WriteTransport.get_write_buffer_limits "asyncio.WriteTransport.get_write_buffer_limits") | 쓰기 흐름 제어를 위한 높은 수위와 낮은 수위를 반환합니다. |
| [`transport.set_write_buffer_limits()`](asyncio-protocol.md#asyncio.WriteTransport.set_write_buffer_limits "asyncio.WriteTransport.set_write_buffer_limits") | 쓰기 흐름 제어를 위한 새로운 높은 수위와 낮은 수위를 설정합니다. |

[`loop.create_datagram_endpoint()`](asyncio-eventloop.md#asyncio.loop.create_datagram_endpoint "asyncio.loop.create_datagram_endpoint")에서 반환된 트랜스포트:

데이터 그램 트랜스포트

|  |  |
| --- | --- |
| [`transport.sendto()`](asyncio-protocol.md#asyncio.DatagramTransport.sendto "asyncio.DatagramTransport.sendto") | 데이터를 원격 피어로 보냅니다. |
| [`transport.abort()`](asyncio-protocol.md#asyncio.DatagramTransport.abort "asyncio.DatagramTransport.abort") | 즉시 트랜스포트를 닫습니다. |

서브 프로세스에 대한 저수준 트랜스포트 추상화. [`loop.subprocess_exec()`](asyncio-eventloop.md#asyncio.loop.subprocess_exec "asyncio.loop.subprocess_exec") 와 [`loop.subprocess_shell()`](asyncio-eventloop.md#asyncio.loop.subprocess_shell "asyncio.loop.subprocess_shell")가 반환합니다:

서브 프로세스 트랜스포트

|  |  |
| --- | --- |
| [`transport.get_pid()`](asyncio-protocol.md#asyncio.SubprocessTransport.get_pid "asyncio.SubprocessTransport.get_pid") | 서브 프로세스의 프로세스 ID를 돌려줍니다. |
| [`transport.get_pipe_transport()`](asyncio-protocol.md#asyncio.SubprocessTransport.get_pipe_transport "asyncio.SubprocessTransport.get_pipe_transport") | 요청한 통신 파이프 (*stdin*, *stdout* 또는 *stderr*)에 대한 트랜스포트를 반환합니다. |
| [`transport.get_returncode()`](asyncio-protocol.md#asyncio.SubprocessTransport.get_returncode "asyncio.SubprocessTransport.get_returncode") | 서브 프로세스 반환 코드를 돌려줍니다. |
| [`transport.kill()`](asyncio-protocol.md#asyncio.SubprocessTransport.kill "asyncio.SubprocessTransport.kill") | 서브 프로세스를 죽입니다. |
| [`transport.send_signal()`](asyncio-protocol.md#asyncio.SubprocessTransport.send_signal "asyncio.SubprocessTransport.send_signal") | 서브 프로세스에 시그널을 보냅니다. |
| [`transport.terminate()`](asyncio-protocol.md#asyncio.SubprocessTransport.terminate "asyncio.SubprocessTransport.terminate") | 서브 프로세스를 중지합니다. |
| [`transport.close()`](asyncio-protocol.md#asyncio.SubprocessTransport.close "asyncio.SubprocessTransport.close") | 서브 프로세스를 죽이고 모든 파이프를 닫습니다. |

## 프로토콜

프로토콜 클래스는 다음 **콜백 메서드를** 구현할 수 있습니다:

|  |  |
| --- | --- |
| `callback` [`connection_made()`](asyncio-protocol.md#asyncio.BaseProtocol.connection_made "asyncio.BaseProtocol.connection_made") | 연결이 이루어질 때 호출됩니다. |
| `callback` [`connection_lost()`](asyncio-protocol.md#asyncio.BaseProtocol.connection_lost "asyncio.BaseProtocol.connection_lost") | 연결이 끊어지거나 닫힐 때 호출됩니다. |
| `callback` [`pause_writing()`](asyncio-protocol.md#asyncio.BaseProtocol.pause_writing "asyncio.BaseProtocol.pause_writing") | 트랜스포트 버퍼가 높은 수위를 초과할 때 호출됩니다. |
| `callback` [`resume_writing()`](asyncio-protocol.md#asyncio.BaseProtocol.resume_writing "asyncio.BaseProtocol.resume_writing") | 트랜스포트 버퍼가 낮은 수위 아래로 내려갈 때 호출됩니다. |

스트리밍 프로토콜 (TCP, 유닉스 소켓, 파이프)

|  |  |
| --- | --- |
| `callback` [`data_received()`](asyncio-protocol.md#asyncio.Protocol.data_received "asyncio.Protocol.data_received") | 어떤 데이터가 수신될 때 호출됩니다. |
| `callback` [`eof_received()`](asyncio-protocol.md#asyncio.Protocol.eof_received "asyncio.Protocol.eof_received") | EOF가 수신될 때 호출됩니다. |

버퍼 된 스트리밍 프로토콜

|  |  |
| --- | --- |
| `callback` [`get_buffer()`](asyncio-protocol.md#asyncio.BufferedProtocol.get_buffer "asyncio.BufferedProtocol.get_buffer") | 새로운 수신 버퍼를 할당하기 위해서 호출됩니다. |
| `callback` [`buffer_updated()`](asyncio-protocol.md#asyncio.BufferedProtocol.buffer_updated "asyncio.BufferedProtocol.buffer_updated") | 수신된 데이터로 버퍼가 갱신될 때 호출됩니다. |
| `callback` [`eof_received()`](asyncio-protocol.md#asyncio.BufferedProtocol.eof_received "asyncio.BufferedProtocol.eof_received") | EOF가 수신될 때 호출됩니다. |

데이터 그램 프로토콜

|  |  |
| --- | --- |
| `callback` [`datagram_received()`](asyncio-protocol.md#asyncio.DatagramProtocol.datagram_received "asyncio.DatagramProtocol.datagram_received") | 데이터 그램이 수신될 때 호출됩니다. |
| `callback` [`error_received()`](asyncio-protocol.md#asyncio.DatagramProtocol.error_received "asyncio.DatagramProtocol.error_received") | 이전의 송신이나 수신 연산이 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 일으킬 때 호출됩니다. |

서브 프로세스 프로토콜

|  |  |
| --- | --- |
| `callback` [`pipe_data_received()`](asyncio-protocol.md#asyncio.SubprocessProtocol.pipe_data_received "asyncio.SubprocessProtocol.pipe_data_received") | 자식 프로세스가 *stdout* 이나 *stderr* 파이프에 데이터를 쓸 때 호출됩니다. |
| `callback` [`pipe_connection_lost()`](asyncio-protocol.md#asyncio.SubprocessProtocol.pipe_connection_lost "asyncio.SubprocessProtocol.pipe_connection_lost") | 자식 프로세스와 통신하는 파이프 중 하나가 닫힐 때 호출됩니다. |
| `callback` [`process_exited()`](asyncio-protocol.md#asyncio.SubprocessProtocol.process_exited "asyncio.SubprocessProtocol.process_exited") | 자식 프로세스가 종료할 때 호출됩니다. [`pipe_data_received()`](asyncio-protocol.md#asyncio.SubprocessProtocol.pipe_data_received "asyncio.SubprocessProtocol.pipe_data_received") 와 [`pipe_connection_lost()`](asyncio-protocol.md#asyncio.SubprocessProtocol.pipe_connection_lost "asyncio.SubprocessProtocol.pipe_connection_lost") 메서드 전에 호출될 수 있습니다. |

## 이벤트 루프 정책

정책은 [`asyncio.get_event_loop()`](asyncio-eventloop.md#asyncio.get_event_loop "asyncio.get_event_loop")와 같은 함수의 동작을 변경하는 저수준 메커니즘입니다. 자세한 내용은 주 [정책 절](asyncio-policy.md#asyncio-policies)을 참조하십시오.

정책 액세스하기

|  |  |
| --- | --- |
| [`asyncio.get_event_loop_policy()`](asyncio-policy.md#asyncio.get_event_loop_policy "asyncio.get_event_loop_policy") | 현재 프로세스 전반의 정책을 돌려줍니다. |
| [`asyncio.set_event_loop_policy()`](asyncio-policy.md#asyncio.set_event_loop_policy "asyncio.set_event_loop_policy") | 새로운 프로세스 전반의 정책을 설정합니다. |
| [`AbstractEventLoopPolicy`](asyncio-policy.md#asyncio.AbstractEventLoopPolicy "asyncio.AbstractEventLoopPolicy") | 정책 객체의 베이스 클래스. |
