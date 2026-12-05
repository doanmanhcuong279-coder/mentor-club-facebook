'use strict';
/*
 * bang-thang-may.js — Mẫu bảng "14.6" cho agent báo cáo thị trường thang máy.
 *
 * Dùng chung ở 2 chỗ để không lệch nhau:
 *   - scripts/init-tables.js        tạo bảng cùng bộ 5 bảng Facebook
 *   - scripts/bao-cao-thang-may.js  tự tạo bảng nếu Base chưa có (chạy lần đầu không cần init-tables)
 *
 * Cột đầu tiên là cột chính (primary) của bảng Lark.
 */
const T = { TEXT: 1, SELECT: 3, DATE: 5, URL: 15 };
const select = (...names) => ({ type: T.SELECT, property: { options: names.map(name => ({ name })) } });
const date = (f = 'yyyy/MM/dd') => ({ type: T.DATE, property: { date_formatter: f, auto_fill: false } });

const NHOM = ['Khách tiềm năng', 'Đối thủ', 'Tin ngành & quy định', 'Ý tưởng content'];
const NGUON = ['Facebook', 'TikTok', 'YouTube', 'Web/Báo', 'Diễn đàn', 'Khác'];
const UU_TIEN = ['Cao', 'Trung bình', 'Thấp'];
const TRANG_THAI = ['Mới', 'Đang xử lý', 'Đã xong', 'Bỏ qua'];

const SPEC = {
  key: '14.6',
  name: '14.6 Tin thị trường thang máy',
  desc: 'Agent quét Facebook · TikTok · web mỗi sáng: khách tiềm năng, đối thủ, tin ngành, ý tưởng content',
  fields: {
    'Tiêu đề': { type: T.TEXT },
    'Nhóm': select(...NHOM),
    'Ưu tiên': select(...UU_TIEN),
    'Nguồn': select(...NGUON),
    'Tóm tắt': { type: T.TEXT },
    'Gợi ý hành động': { type: T.TEXT },
    'Khu vực': { type: T.TEXT },
    'Đối tượng': { type: T.TEXT },
    'Link': { type: T.URL },
    'Ngày đăng': date(),
    'Ngày báo cáo': date(),
    // Đội sale/marketing tự đổi khi xử lý — agent chỉ ghi "Mới" cho dòng mới.
    'Trạng thái': select(...TRANG_THAI),
  },
};

module.exports = { SPEC, NHOM, NGUON, UU_TIEN, TRANG_THAI };
