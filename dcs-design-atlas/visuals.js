// Sơ đồ giải thích tự dựng. Nhãn chỉ nêu thông tin đã được gắn ở RDD/ED;
// nơi tài liệu chưa cho protocol/port, sơ đồ không tự điền giá trị.
const step = (title, detail, kind = "service") => ({ title, detail, kind });
const lane = (title, steps, edges = []) => ({ title, steps, edges });

export const visuals = {
  overview: {
    title: "Hai đường cần theo dõi trong kiến trúc tổng thể", refs: ["ED01", "ED02", "ED03", "ED06"],
    lanes: [
      lane("Đường phục vụ", [step("Người dùng / đối tác", "Nguồn yêu cầu hoặc dữ liệu", "external"), step("Network VPC", "Điểm vào, LB và kiểm soát mạng", "network"), step("Transit Gateway", "Chuyển tiếp giữa các VPC", "network"), step("PoC VPC", "Web, AP, EAI và DB", "compute"), step("PROSRV core", "Xử lý tính lương ngoài PoC", "external")], ["vào AWS", "route", "tới workload", "trao đổi dữ liệu"]),
      lane("Đường phục hồi production", [step("Tokyo", "Region phục vụ chính", "compute"), step("Backup / log", "Dữ liệu phục hồi theo ED06", "data"), step("Osaka", "Pilot light; kích hoạt theo runbook", "recovery")], ["sao chép", "dựng/restore"])
    ],
    note: "Sơ đồ là bản giải thích. Hình gốc bên dưới giữ toàn bộ chi tiết và đường nối trong tài liệu."
  },
  system: {
    title: "Phân lớp xử lý nghiệp vụ", refs: ["RDD02", "ED01", "ED02", "ED03"],
    lanes: [lane("Luồng PoC tới core", [step("Điểm tiếp nhận", "DMZ / portal và các giao diện", "external"), step("Tầng ứng dụng", "AP xử lý nghiệp vụ", "compute"), step("EAI", "DataSpider và FTP trao đổi dữ liệu", "compute"), step("PROSRV core", "Xử lý tính lương và trả kết quả", "external")], ["request", "dữ liệu", "tích hợp"])],
    note: "PoC và PROSRV là hai biên chức năng; cần xem cả đường dữ liệu lẫn đường mạng."
  },
  environment: {
    title: "Account, Region và phạm vi DR", refs: ["ED01", "ED02", "ED06"],
    lanes: [lane("Production", [step("Production account", "Tách quyền và tài nguyên", "network"), step("Tokyo", "Workload chính, HA theo từng thành phần", "compute"), step("Osaka", "DR pilot light", "recovery")], ["chạy chính", "phục hồi"]), lane("Non-production", [step("Staging account", "Staging tại Tokyo", "compute"), step("Development account", "Acceptance / RDV / NFN theo ED02", "compute")], ["hai account riêng; không phải traffic flow"])],
    note: "Mũi tên ở hàng non-production chỉ quan hệ phân loại, không biểu thị kết nối mạng giữa hai account."
  },
  network: {
    title: "Hai nguồn traffic đi vào nền tảng mạng", refs: ["ED02", "ED03"],
    lanes: [lane("Internet", [step("Browser / SFTP", "Nguồn công khai", "external"), step("Public LB", "Nhận HTTPS hoặc TCP theo luồng", "network"), step("Network Firewall", "Kiểm soát theo rule", "security"), step("TGW", "Định tuyến tới PoC", "network"), step("PoC VPC", "Target ứng dụng", "compute")], ["ingress", "kiểm tra", "route", "đích"]), lane("Đường riêng", [step("DC / đối tác", "Nguồn ngoài AWS", "external"), step("Direct Connect", "Circuit riêng", "network"), step("DX Gateway / TGW", "Nối vào VPC", "network"), step("PoC VPC", "Dịch vụ tích hợp", "compute")], ["private line", "attachment", "đích"])],
    note: "Mỗi luồng phải kiểm tra route chiều đi và chiều trả về; hai hàng không có cùng protocol hoặc mức HA."
  },
  vpc: {
    title: "Tách hub mạng khỏi vùng workload", refs: ["RDD02", "ED02", "ID_VPC_PRD"],
    lanes: [lane("Production / staging", [step("Network VPC", "LB, firewall, DNS và điểm kết nối", "network"), step("TGW", "Định tuyến giữa VPC", "network"), step("PoC VPC", "Các subnet DMZ, AP, DB", "compute")], ["attachment", "attachment"])],
    note: "CIDR và số lượng VPC chính xác cần đọc trong ED02 và workbook tham số; development có cấu trúc khác."
  },
  subnets: {
    title: "Đọc một subnet trong ngữ cảnh đường đi", refs: ["ED02", "ID_SUBNET_PRD"],
    lanes: [lane("Quan hệ cấu hình", [step("VPC CIDR", "Không gian địa chỉ của VPC", "network"), step("Subnet + AZ", "Vị trí cấp IP cho workload", "network"), step("Route table", "Next hop cho đích", "network"), step("NACL / SG", "Cho phép traffic tại subnet và endpoint", "security")], ["chia dải", "gắn route", "kiểm soát"])],
    note: "Đây là sơ đồ quan hệ cấu hình, không phải một gói tin đi lần lượt qua bốn hộp."
  },
  tgw: {
    title: "Cách TGW chọn đường giữa hai attachment", refs: ["ED02", "ID_TGW_PRD"],
    lanes: [lane("Tra route", [step("Attachment vào", "VPC hoặc kết nối DX", "external"), step("Association", "Chọn TGW route table để tra", "network"), step("Route table", "Tuyến tĩnh hoặc propagated route", "network"), step("Attachment ra", "VPC đích; blackhole có thể chặn", "network")], ["gắn bảng", "lookup", "next hop"])],
    note: "Propagation đưa route vào bảng; association chọn bảng tra. Cả route trả về ở chiều ngược cũng phải tồn tại."
  },
  routing: {
    title: "Các điểm cần kiểm tra cho kết nối hai chiều", refs: ["ED02", "ID_ROUTE_PRD"],
    lanes: [lane("Đường đi", [step("Subnet nguồn", "Route tới đích", "network"), step("TGW / firewall", "Next hop và kiểm tra", "security"), step("Subnet đích", "Route, NACL và security group", "compute")], ["forward path", "allow"]), lane("Đường trả về", [step("Subnet đích", "Route về CIDR nguồn", "compute"), step("TGW / firewall", "Đường đối xứng theo thiết kế", "security"), step("Subnet nguồn", "NACL cho response", "network")], ["return path", "response"])],
    note: "NACL không theo dõi trạng thái phiên; cần kiểm tra cả chiều trả về."
  },
  dx: {
    title: "Đường riêng từ DC vào workload", refs: ["ED03", "ED06", "ID_DX_PRD"],
    lanes: [lane("Kết nối", [step("DC / đối tác", "Nguồn ngoài AWS", "external"), step("DX circuit", "Đường truyền riêng; HA theo từng tuyến", "network"), step("DX Gateway", "Kết nối phía AWS", "network"), step("Transit Gateway", "Route tới VPC", "network"), step("PoC service", "Đích ứng dụng hoặc EAI", "compute")], ["private line", "gateway", "attachment", "route"])],
    note: "ED06 nêu có tuyến single path; sơ đồ không ngụ ý có circuit dự phòng."
  },
  dns: {
    title: "Phân giải tên và chuyển endpoint", refs: ["ED02", "ED03", "ID_DNS_PRD"],
    lanes: [lane("Truy vấn tên", [step("Client", "Internet hoặc mạng nội bộ", "external"), step("Resolver", "Chọn nơi hỏi theo DNS rule", "network"), step("Hosted zone / DNS ngoài", "Trả record phù hợp", "network"), step("Endpoint", "LB hoặc dịch vụ đích", "compute")], ["query", "lookup", "resolve"])],
    note: "DNS trả địa chỉ; traffic ứng dụng sau đó đi theo route riêng. Khi cutover, TTL/cache ảnh hưởng thời gian chuyển."
  },
  lb: {
    title: "Nhận kết nối và chọn target", refs: ["ED02", "ED03"],
    lanes: [lane("Web", [step("Client", "HTTPS/TCP 443 theo ED03", "external"), step("Public ALB", "Listener và rule theo context", "network"), step("Network path", "NFW / TGW theo thiết kế", "security"), step("Internal LB", "Chuyển tới target group", "network"), step("Portal / AP", "Backend port theo từng luồng", "compute")], ["443", "route", "forward", "target"]), lane("File", [step("SFTP client", "TCP 22", "external"), step("Public NLB", "Listener TCP", "network"), step("Network path", "NFW / TGW", "security"), step("SFTP server", "SSH key authentication", "compute")], ["22", "route", "target"])],
    note: "ALB xử lý HTTP; NLB chuyển TCP. Health check chỉ đánh giá target theo cấu hình của nó."
  },
  nfw: {
    title: "Vị trí các lớp kiểm soát", refs: ["ED02", "ED05", "ID_NFW_PRD"],
    lanes: [lane("Request web", [step("Public ALB + WAF", "Kiểm tra HTTP", "security"), step("Route qua NFW", "Đưa traffic tới firewall endpoint", "network"), step("Network Firewall", "Rule mạng", "security"), step("PoC target", "SG / NACL ở đích", "compute")], ["HTTP check", "inspection", "allow/deny"])],
    note: "Sơ đồ chỉ minh họa các lớp; thứ tự thực tế của từng luồng phải đối chiếu route và hình gốc trong ED02."
  },
  endpoints: {
    title: "Hai cách truy cập AWS service trong VPC", refs: ["ED02"],
    lanes: [lane("Gateway endpoint · S3", [step("Workload subnet", "Nguồn request", "compute"), step("Route table", "Tuyến tới gateway endpoint", "network"), step("S3", "Service đích theo endpoint policy", "data")], ["route", "AWS network"]), lane("Interface endpoint", [step("Workload subnet", "Nguồn request", "compute"), step("Private DNS + ENI", "Địa chỉ riêng và SG", "network"), step("AWS service", "Service được chọn trong ED02", "external")], ["resolve", "private connection"])],
    note: "Endpoint policy và IAM cùng ảnh hưởng quyền truy cập; không phải mọi AWS service đều dùng cùng loại endpoint."
  },
  servers: {
    title: "Các tầng xử lý trong PoC VPC", refs: ["RDD02", "ED02"],
    lanes: [lane("Luồng ứng dụng", [step("DMZ", "Web / portal nhận yêu cầu", "network"), step("AP", "Runtime ứng dụng", "compute"), step("EAI / batch", "Trao đổi và xử lý nền", "compute"), step("DB", "Lưu trạng thái nghiệp vụ", "data")], ["request", "gọi dịch vụ", "đọc/ghi"])],
    note: "Đây là quan hệ tầng; không phải mọi request đều đi qua EAI hoặc batch. Inventory ED02 quyết định server cụ thể."
  },
  middleware: {
    title: "Middleware gắn với vai trò server", refs: ["ED02"],
    lanes: [lane("Web và ứng dụng", [step("Apache", "Nhận/điều phối HTTP", "network"), step("JBoss", "Chạy logic ứng dụng", "compute"), step("Database", "Lưu trạng thái", "data")], ["request", "read/write"]), lane("Tích hợp và HA", [step("DataSpider / HULFT", "Trao đổi và xử lý dữ liệu", "compute"), step("Db2 / CLUSTERPRO X", "Lưu dữ liệu và chuyển vai trò", "data")], ["phụ thuộc theo dịch vụ"])],
    note: "Hai hàng là nhóm vai trò phần mềm, không phải một luồng mạng duy nhất. Server và version cụ thể xem ED02."
  },
  database: {
    title: "Hai cơ chế database trong cùng project", refs: ["ED02", "ED06"],
    lanes: [lane("PoC / Db2", [step("Ứng dụng PoC", "Đọc/ghi dữ liệu lõi", "compute"), step("Db2 Active", "Writer tại Tokyo", "data"), step("Standby / DR", "CLUSTERPRO, backup/log theo phạm vi", "recovery")], ["DB connection", "HA / DR"]), lane("Portal / Aurora", [step("Ứng dụng", "Kết nối endpoint", "compute"), step("Cluster endpoint", "Hướng tới writer", "network"), step("Aurora", "Reader/failover tùy môi trường", "data")], ["DB connection", "writer"])],
    note: "Hai hàng có cơ chế failover khác nhau; replica không thay thế backup."
  },
  db2: {
    title: "HA Tokyo và DR Osaka là hai cơ chế", refs: ["ED02", "ED06"],
    lanes: [lane("HA trong Tokyo", [step("Db2 Active", "Node xử lý ghi", "data"), step("CLUSTERPRO X", "Phát hiện lỗi/chuyển vai trò", "recovery"), step("Db2 Standby", "Nhận vai trò theo thiết kế", "data")], ["heartbeat", "failover"]), lane("DR khác Region", [step("Backup + log", "Nguồn phục hồi từ Tokyo", "data"), step("Osaka", "Node DR ngoài cluster Tokyo", "recovery"), step("Restore / cutover", "Các bước theo ED06", "recovery")], ["sao chép", "kích hoạt"])],
    note: "Không đọc node Osaka như một standby tự động trong cùng cluster. Storage shared/mirror cần xem sơ đồ gốc ED02/ED06."
  },
  aurora: {
    title: "Đường kết nối khi writer thay đổi", refs: ["ED02"],
    lanes: [lane("Aurora cluster", [step("Ứng dụng", "Dùng cluster endpoint", "compute"), step("Cluster endpoint", "Hướng tới writer hiện tại", "network"), step("Writer", "Xử lý ghi", "data"), step("Reader", "Có thể được nâng vai trò nếu thiết kế HA", "recovery")], ["DB connection", "resolve", "failover"])],
    note: "Số reader và khả năng failover phải kiểm tra theo bảng môi trường trong ED02."
  },
  security: {
    title: "Các lớp bảo vệ một request", refs: ["RDD05", "ED05"],
    lanes: [lane("Kiểm soát", [step("Danh tính", "IAM, MFA, điều kiện truy cập", "security"), step("Điểm vào", "WAF / NFW theo loại traffic", "security"), step("Workload", "SG / NACL và quyền ứng dụng", "compute"), step("Dữ liệu", "KMS / TLS", "data"), step("Audit", "Log truy cập và thay đổi", "recovery")], ["authorize", "inspect", "protect", "record"])],
    note: "Các lớp không nằm nối tiếp như một gói tin; đây là thứ tự kiểm tra bảo mật khi phân tích một luồng."
  },
  iam: {
    title: "Cách một request IAM được đánh giá", refs: ["ED05"],
    lanes: [lane("Quyền truy cập", [step("Principal", "User / role trong account", "external"), step("Policy", "Action và resource được yêu cầu", "security"), step("Condition", "MFA, source IP nếu áp dụng", "security"), step("AWS API", "Chỉ thực hiện khi được phép", "compute")], ["request", "evaluate", "allow/deny"])],
    note: "Đây là nguyên lý IAM; tên principal và policy thực tế cần xem ED05."
  },
  kms: {
    title: "Quyền dữ liệu và quyền key là hai kiểm tra", refs: ["ED05"],
    lanes: [lane("Dữ liệu lưu trữ", [step("Ứng dụng / operator", "Yêu cầu đọc hoặc ghi", "external"), step("Quyền tài nguyên", "IAM / resource policy", "security"), step("KMS key", "Quyền dùng key để mã hóa/giải mã", "security"), step("Storage", "Dữ liệu mã hóa at rest", "data")], ["access", "key use", "encrypt/decrypt"])],
    note: "TLS là lớp bảo vệ khi truyền; sơ đồ này chỉ mô tả đường truy cập dữ liệu lưu trữ."
  },
  operations: {
    title: "Từ tín hiệu tới hành động vận hành", refs: ["RDD07", "ED_Operations"],
    lanes: [lane("Phản ứng sự cố", [step("Workload / AWS", "Metric, log, event", "compute"), step("CloudWatch / Zabbix", "Thu nhận và đánh giá", "network"), step("Alert", "Thông báo đội trực", "security"), step("Runbook", "Điều tra và phục hồi", "recovery")], ["telemetry", "threshold", "response"])],
    note: "Một metric không thay thế kiểm tra nghiệp vụ; xem sheet vận hành để biết ngưỡng và chủ thể xử lý."
  },
  monitoring: {
    title: "Ba cấp tín hiệu giám sát", refs: ["RDD07", "ED_Operations"],
    lanes: [lane("Tín hiệu", [step("Tài nguyên", "CPU, memory, disk", "compute"), step("Runtime", "Process, port, log", "compute"), step("Dịch vụ", "Health check / giao dịch", "external")], ["bổ sung", "bổ sung"])],
    note: "Ba ô là các mức quan sát bổ sung nhau, không phải luồng traffic. Ngưỡng và evaluation period xem Operations Design."
  },
  logging: {
    title: "Ghép nhiều nguồn log khi điều tra", refs: ["ED02", "ED05"],
    lanes: [lane("Bằng chứng", [step("CloudTrail", "Thay đổi AWS API", "security"), step("Flow / NFW logs", "Metadata và quyết định mạng", "network"), step("LB / app logs", "Request và xử lý ứng dụng", "compute"), step("S3 / Logs", "Lưu và tra cứu theo retention", "data")], ["correlate", "correlate", "retain"])],
    note: "Các nguồn log phát sinh song song; mũi tên biểu thị cách ghép dữ liệu điều tra, không phải đường traffic."
  },
  backup: {
    title: "Từ bản sao tới dịch vụ đã phục hồi", refs: ["ED06", "ED02"],
    lanes: [lane("Backup", [step("Workload / DB", "Nguồn dữ liệu", "compute"), step("Backup + log", "Điểm khôi phục", "data"), step("Lưu trữ / copy", "Theo chính sách từng workload", "data"), step("Restore test", "Chứng minh bản sao dùng được", "recovery")], ["tạo bản sao", "retention", "kiểm thử"])],
    note: "Replication và backup có mục tiêu khác nhau; RPO/RTO xem theo thành phần trong ED06."
  },
  ha: {
    title: "Failover trong một Region", refs: ["RDD06", "ED06"],
    lanes: [lane("Chuỗi chuyển đổi", [step("Active / target", "Node đang phục vụ", "compute"), step("Health check", "Phát hiện lỗi", "network"), step("Standby / target khác", "Nhận traffic hoặc vai trò", "recovery"), step("Kiểm thử dịch vụ", "Xác nhận nghiệp vụ", "external")], ["lỗi", "failover", "verify"])],
    note: "LB, Db2 và Aurora có cơ chế chuyển khác nhau; một số tuyến ngoài không có standby."
  },
  dr: {
    title: "Trình tự kích hoạt pilot light", refs: ["RDD06", "ED06"],
    lanes: [lane("Trạng thái bình thường", [step("Tokyo", "Production phục vụ chính", "compute"), step("Backup / log", "Sao chép theo chính sách", "data"), step("Osaka pilot light", "Nền tảng dự phòng", "recovery")], ["bảo vệ dữ liệu", "copy"]), lane("Khi quyết định DR", [step("Kích hoạt", "Quyết định và chạy runbook", "recovery"), step("Dựng + restore", "Tài nguyên và dữ liệu ở Osaka", "recovery"), step("Đổi endpoint", "DNS/route theo thiết kế", "network"), step("Kiểm thử", "Xác nhận dịch vụ", "external")], ["thủ công", "cutover", "verify"])],
    note: "Không biểu diễn DR là tự động. Thời gian thực tế còn phụ thuộc các bước dựng, restore và kiểm thử."
  },
  external: {
    title: "Ba biên tích hợp ngoài PoC", refs: ["RDD03", "ED03"],
    lanes: [lane("Người dùng", [step("Browser / customer", "HTTPS hoặc SFTP", "external"), step("Public ingress", "LB và lớp bảo vệ", "network"), step("PoC", "Web hoặc SFTP target", "compute")], ["Internet", "route"]), lane("Đối tác", [step("Partner / DC", "Hệ thống ngoài AWS", "external"), step("DX / TGW", "Đường riêng", "network"), step("PoC / EAI", "Xử lý trao đổi", "compute")], ["private link", "route"]), lane("Core", [step("PoC / EAI", "Chuẩn bị dữ liệu", "compute"), step("PROSRV core", "Xử lý tính lương", "external")], ["integration"])],
    note: "Ba hàng là các kiểu kết nối khác nhau; port và mức HA phải đọc theo từng hệ thống trong ED03."
  },
  internet: {
    title: "Ingress và egress không dùng cùng một đường", refs: ["ED03"],
    lanes: [lane("Ingress", [step("Client Internet", "Browser / SFTP", "external"), step("Public endpoint", "ALB hoặc NLB", "network"), step("PoC target", "Ứng dụng hoặc SFTP", "compute")], ["HTTPS 443 / SFTP 22", "inspection + route"]), lane("Egress", [step("PoC workload", "Chủ động gọi ra", "compute"), step("Network VPC", "Egress path theo thiết kế", "network"), step("SaaS / ASP", "Dịch vụ đích ngoài AWS", "external")], ["route", "external call"])],
    note: "Địa chỉ nguồn egress và policy đối tác cần xác minh theo từng luồng; không suy từ đường ingress."
  },
  web: {
    title: "Đường Browser → portal/workflow", refs: ["ED03", "ED02"],
    lanes: [lane("Request HTTPS", [step("Browser", "REST / SSO client", "external"), step("Public ALB", "HTTPS · TCP 443; context root", "network"), step("NFW + TGW", "Kiểm soát và định tuyến", "security"), step("PoC LB", "Chuyển tới target", "network"), step("Portal / workflow", "Backend TCP 40000 theo ED03", "compute")], ["TCP 443", "route", "forward", "TCP 40000"])],
    note: "SSO là dependency xác thực; đường trả về và vị trí kết thúc TLS xem ED03."
  },
  sftp: {
    title: "Đường Customer SFTP", refs: ["ED03", "ED02"],
    lanes: [lane("Upload file", [step("Customer", "Source IP được phép", "external"), step("Public NLB", "SFTP / SSH · TCP 22", "network"), step("Network Firewall", "Kiểm soát luồng", "security"), step("TGW + internal NLB", "Định tuyến và chọn target", "network"), step("SFTP server", "SSH public key; nhận file", "compute")], ["TCP 22", "inspection", "route", "authentication"])],
    note: "Kết nối TCP thành công chưa chứng minh file đã qua xử lý downstream."
  },
  "private-links": {
    title: "Kết nối private với nhiều hệ thống", refs: ["ED03"],
    lanes: [lane("Đường chung", [step("Partner / DCS DC", "D-Coret, HR-One, MUMSS hoặc maintenance", "external"), step("Dedicated line / DX", "Circuit theo từng đối tác", "network"), step("DXGW / TGW", "Attachment và route", "network"), step("PoC endpoint", "Web, EAI hoặc đích bảo trì", "compute")], ["private line", "gateway", "route"])],
    note: "Mỗi đối tác dùng cấu hình và phạm vi HA riêng; sơ đồ này chỉ mô tả các khối chung."
  },
  prosrv: {
    title: "Chuỗi dữ liệu PoC ↔ PROSRV", refs: ["RDD03", "ED03"],
    lanes: [lane("Tính lương", [step("PoC", "Tiếp nhận và lưu dữ liệu đầu vào", "data"), step("EAI / DataSpider", "Biến đổi và trao đổi dữ liệu", "compute"), step("FTP / network", "Đường chuyển tới core", "network"), step("PROSRV core", "Tính lương, sinh kết quả", "external"), step("PoC", "Nhận kết quả/báo cáo", "data")], ["input", "transform", "transfer", "result"])],
    note: "Protocol/port chi tiết và lịch batch cần đọc tại ED03; sơ đồ không tự gán giá trị khi nguồn chưa rõ."
  },
  partner: {
    title: "Dependency chung của hai đối tác", refs: ["ED03", "ED06"],
    lanes: [lane("Production", [step("MUMSS + HR-One", "Các dịch vụ đối tác", "external"), step("Chiba DC", "Điểm tập trung tuyến", "external"), step("Shared DX circuit", "Single circuit theo ED03", "network"), step("TGW / PoC", "Đích tích hợp", "compute")], ["private", "shared path", "route"]), lane("Staging", [step("HR-One", "Đối tác được kết nối", "external"), step("Staging", "Không bao gồm MUMSS theo ED03", "compute")], ["private link"])],
    note: "Shared circuit là dependency chung và không được mô tả như đường có backup."
  },
  cicd: {
    title: "Chuỗi thay đổi hạ tầng bằng mã", refs: ["ED07"],
    lanes: [lane("IaC", [step("Commit", "Thay đổi Terraform", "compute"), step("Review / plan", "Kiểm tra diff", "security"), step("Apply", "Theo quyền của môi trường", "compute"), step("State", "Ghi trạng thái tài nguyên", "data")], ["pipeline", "approval", "record"])],
    note: "Đây là sơ đồ nguyên lý pipeline; stage và approval thực tế phải đối chiếu ED07."
  },
  performance: {
    title: "Từ yêu cầu tới bằng chứng hiệu năng", refs: ["RDD04", "ED04"],
    lanes: [lane("Kiểm chứng", [step("Workload", "Người dùng đồng thời / throughput", "external"), step("Mục tiêu", "Response time theo dịch vụ", "data"), step("Thiết kế", "LB, compute, DB sizing", "compute"), step("Load test", "Đo tại điểm được ED04 định nghĩa", "recovery")], ["điều kiện", "sizing", "đo"])],
    note: "Mốc 3,0 s và 5,0 s phải đọc cùng phạm vi đo; không phải số đo production."
  },
  migration: {
    title: "Chuỗi Blue / Green cutover", refs: ["RDD08"],
    lanes: [lane("Chuyển đổi", [step("FINEQloud · Blue", "Hệ thống cũ đang phục vụ", "external"), step("AWS · Green", "Dựng, migrate và test", "compute"), step("Rehearsal", "Kiểm thử cutover/rollback", "security"), step("DNS switch", "Đưa client sang Green", "network"), step("Go / rollback", "Theo tiêu chí xác nhận", "recovery")], ["migrate", "verify", "cutover", "decision"])],
    note: "Hai bản RDD08 có khác biệt; chi tiết cutover cần chốt phiên bản trước khi thực hiện."
  },
  testing: {
    title: "Các lớp kiểm thử trước Go / No-Go", refs: ["RDD09"],
    lanes: [lane("Từ cấu phần tới nghiệp vụ", [step("Unit", "Component / cấu hình", "compute"), step("Internal integration", "Các dịch vụ trong AWS", "network"), step("External integration", "Đối tác và core", "external"), step("System / UAT", "Nghiệp vụ đầu cuối", "data"), step("Rehearsal", "Migration / DR theo kế hoạch", "recovery")], ["mở rộng phạm vi", "đường ngoài", "nghiệp vụ", "quy trình"])],
    note: "Mỗi lớp phải có expected result và evidence; sơ đồ không ngụ ý lớp trước đã đạt."
  },
  trace: {
    title: "Truy vết hai chiều", refs: ["RDD00", "ED00"],
    lanes: [lane("Chiều xuôi", [step("Requirement", "Lý do và tiêu chí", "external"), step("RDD", "Yêu cầu có mã/sheet/ô", "data"), step("ED", "Phương án thiết kế", "compute"), step("Component", "Tài nguyên và luồng", "network")], ["được ghi", "được giải", "được hiện thực"]), lane("Chiều ngược", [step("Component", "Thành phần đang xem", "network"), step("ED", "Thiết kế giải thích nó", "compute"), step("RDD", "Yêu cầu gốc", "data")], ["trace back", "trace back"])],
    note: "Liên kết chỉ đáng tin khi tới đúng workbook, sheet và vị trí; các khoảng ô xem trong Reference."
  },
  issues: {
    title: "Quy trình xử lý điểm chưa rõ", refs: [],
    lanes: [lane("Review", [step("Phát hiện", "Thiếu nguồn / khác phiên bản", "external"), step("Giữ bằng chứng", "Hai bản và vị trí mâu thuẫn", "data"), step("Người phụ trách xác nhận", "Chốt bản hiệu lực", "security"), step("Cập nhật Atlas", "Mapping, sơ đồ và test", "compute")], ["ghi lại", "review", "sửa"] )],
    note: "Đây là quy trình kiểm chứng thông tin, không phải kiến trúc AWS."
  }
};
