import React, { useState } from 'react';
import { Gift, Sparkles, CheckCircle, Award, ShieldCheck, MapPin } from 'lucide-react';
import { useGold } from '../../context/GoldContext';
import { useAuth } from '../../context/AuthContext';
import { GoldButton } from '../../components/common/GoldButton';

export const CustomerRedeem: React.FC = () => {
  const { user } = useAuth();
  const { subscriptions } = useGold();

  const userSub = subscriptions.find((s) => s.userId === user?.id || s.userName === user?.name) || subscriptions[0];
  const [selectedShowroom, setSelectedShowroom] = useState('Hyderabad Flagship (Pot Market)');
  const [voucherClaimed, setVoucherClaimed] = useState(false);

  const totalValue = (userSub?.totalPaid || 110000) + (userSub?.bonusAmount || 10000);

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    setVoucherClaimed(true);
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] ">
          LOYALTY MATURITY DESK
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold  mt-0.5">
          Scheme Maturity & Jewellery Redemption
        </h1>
        <p className="text-xs  mt-1">
          Redeem your accumulated gold deposits with zero making charges and your full 12th month bonus!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Scheme Status (7 cols) */}
        <div className="lg:col-span-7 bg-[#EFE6D5] border border-[#B89F72] rounded-sm p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-[#D2C3AB]">
            <div>
              <h3 className="font-serif text-lg font-bold ">
                {userSub?.planName}
              </h3>
              <span className="text-xs  font-mono">
                A/C: {userSub?.subscriptionNumber}
              </span>
            </div>
            <span className="bg-[#E3EDE0]  border border-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-xs uppercase">
              {userSub?.status === 'MATURED' ? 'Eligible for Redemption' : 'Active (Bonus Accruing)'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="bg-[#FAF6EE] border border-[#D2C3AB] p-3.5 rounded-xs">
              <span className=" block uppercase text-[10px]">Your Deposits (11 Months)</span>
              <strong className="text-xl font-serif font-bold ">
                ₹{userSub?.totalPaid.toLocaleString('en-IN')}
              </strong>
            </div>

            <div className="bg-[#FAF6EE] border border-[#D2C3AB] p-3.5 rounded-xs">
              <span className=" block uppercase text-[10px]">12th Month Sri Ganesh Bonus</span>
              <strong className="text-xl font-serif font-bold ">
                + ₹{userSub?.bonusAmount.toLocaleString('en-IN')}
              </strong>
            </div>
          </div>

          {/* Benefits List */}
          <div className="space-y-2.5 pt-2">
            <div className="flex items-center gap-2 text-xs ">
              <CheckCircle className="w-4 h-4  shrink-0" />
              <span>0% Making Charges (VA up to 18%) completely waived across any 22K jewellery</span>
            </div>
            <div className="flex items-center gap-2 text-xs ">
              <CheckCircle className="w-4 h-4  shrink-0" />
              <span>Redeemable across Nakshi bangles, temple harams, chokers, or 999 coins</span>
            </div>
            <div className="flex items-center gap-2 text-xs ">
              <CheckCircle className="w-4 h-4  shrink-0" />
              <span>Complimentary private bridal suite consultation with senior master karigar</span>
            </div>
          </div>

          <div className="p-4 bg-[#EFE6D5] border border-[#D2C3AB] rounded-xs flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-bold ">
              Total Redeemable Jewellery Value:
            </span>
            <span className="text-2xl font-serif font-bold ">
              ₹{totalValue.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Right Column: Voucher Claim Form (5 cols) */}
        <div className="lg:col-span-5 bg-[#FAF6EE] border border-[#B89F72] rounded-sm p-6 space-y-4">
          <h3 className="font-serif text-lg font-bold ">
            Generate Redemption Voucher
          </h3>
          <p className="text-xs ">
            Lock your bonus voucher to present at your preferred flagship sanctum.
          </p>

          {voucherClaimed ? (
            <div className="bg-[#EFE6D5] border border-emerald-600/60 rounded-xs p-5 space-y-3 text-center animate-in zoom-in-95">
              <Sparkles className="w-8 h-8  mx-auto" />
              <h4 className="font-serif text-lg font-bold ">
                Voucher Generated!
              </h4>
              <p className="text-xs ">
                Voucher Code: <strong className=" font-mono">SGBW-REDEEM-2025-998</strong>
              </p>
              <p className="text-[11px] ">
                Present this voucher along with original photo ID at {selectedShowroom}.
              </p>
            </div>
          ) : (
            <form onSubmit={handleClaim} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider  mb-1 font-semibold">
                  Preferred Pickup Showroom
                </label>
                <select
                  value={selectedShowroom}
                  onChange={(e) => setSelectedShowroom(e.target.value)}
                  className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3 py-2 text-xs  focus:outline-none focus:border-[#E5B544]"
                >
                  <option value="Hyderabad Flagship (Pot Market)">Hyderabad (Pot Market)</option>
                  <option value="Bengaluru Flagship (Commercial St)">Bengaluru (Commercial St)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider  mb-1 font-semibold">
                  Registered Subscriber
                </label>
                <input
                  type="text"
                  disabled
                  value={user?.name || 'Srihan'}
                  className="w-full bg-[#FAF6EE] border border-[#D2C3AB] rounded-xs px-3 py-2 text-xs "
                />
              </div>

              <GoldButton type="submit" variant="primary" className="w-full">
                Generate Digital Redemption Voucher
              </GoldButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
